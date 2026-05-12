const { pool }              = require('../config/db');
const InscripcionModel      = require('../models/inscripcion.model');
const GrupoModel            = require('../models/grupo.model');
const AlumnoModel           = require('../models/alumno.model');
const { validateSchedule, validateCapacity } = require('../utils/scheduleValidator');

const InscripcionController = {

  /**
   * POST /api/v1/inscripciones
   *
   * Flujo completo de inscripción con transacción MySQL:
   *  1. Validar que alumno y grupo existen y están activos.
   *  2. Verificar que no está ya inscrito en el mismo grupo.
   *  3. Validar cupo disponible.
   *  4. Obtener horario actual del alumno.
   *  5. Ejecutar algoritmo de detección de empalmes.
   *  6. Si todo pasa → INSERT inscripción + UPDATE cupo (atómico).
   */
  async inscribir(req, res, next) {
    const { alumno_id, grupo_id, ciclo_escolar } = req.body;
    const conn = await pool.getConnection();

    try {
      // ── 1. Verificar existencia ────────────────────────────────
      const alumno = await AlumnoModel.findById(alumno_id);
      if (!alumno || !alumno.activo) {
        return res.status(404).json({ ok: false, message: 'Alumno no encontrado o inactivo.' });
      }

      const grupoCandidato = await GrupoModel.findById(grupo_id);
      if (!grupoCandidato || !grupoCandidato.activo) {
        return res.status(404).json({ ok: false, message: 'Grupo no encontrado o inactivo.' });
      }

      // ── 2. Verificar inscripción duplicada ─────────────────────
      const yaInscrito = await InscripcionModel.findByAlumnoGrupoCiclo(
        alumno_id, grupo_id, ciclo_escolar
      );
      if (yaInscrito && yaInscrito.estado === 'ACTIVA') {
        return res.status(409).json({
          ok: false,
          message: 'El alumno ya está inscrito en este grupo.',
        });
      }

      // ── 3. Validar cupo ────────────────────────────────────────
      const capacidad = validateCapacity(grupoCandidato);
      if (!capacidad.valid) {
        return res.status(422).json({
          ok:        false,
          message:   `El grupo "${grupoCandidato.clave_grupo}" no tiene cupo disponible.`,
          cupo:      { maximo: grupoCandidato.cupo_maximo, actual: grupoCandidato.cupo_actual },
        });
      }

      // ── 4. Obtener horario actual ──────────────────────────────
      const gruposActuales = await InscripcionModel.findGruposActivosByAlumno(
        alumno_id, ciclo_escolar
      );

      // ── 5. Algoritmo de empalmes ───────────────────────────────
      const validacion = validateSchedule(grupoCandidato, gruposActuales);
      if (!validacion.valid) {
        return res.status(422).json({
          ok:       false,
          message:  'El horario se empalma con una clase ya inscrita.',
          conflict: validacion.conflict,
        });
      }

      // ── 6. Transacción: INSERT + UPDATE cupo (atómico) ─────────
      await conn.beginTransaction();

      await InscripcionModel.create(alumno_id, grupo_id, ciclo_escolar, conn);

      const cupoActualizado = await GrupoModel.updateCupo(grupo_id, +1, conn);
      if (!cupoActualizado) {
        await conn.rollback();
        return res.status(422).json({
          ok: false,
          message: 'No se pudo reservar el cupo. Intenta de nuevo.',
        });
      }

      await conn.commit();

      // Respuesta final enriquecida
      const inscripcionFinal = await InscripcionModel.findGruposActivosByAlumno(
        alumno_id, ciclo_escolar
      );

      return res.status(201).json({
        ok:      true,
        message: `Inscripción exitosa en ${grupoCandidato.clave_grupo}.`,
        data: {
          grupo:     grupoCandidato.clave_grupo,
          materia:   grupoCandidato.materia_nombre,
          horario:   `${grupoCandidato.hora_inicio} - ${grupoCandidato.hora_fin}`,
          dias:      grupoCandidato.dias_semana,
          salon:     grupoCandidato.salon,
          cupo_restante: capacidad.disponible - 1,
          total_materias_inscritas: inscripcionFinal.length,
        },
      });

    } catch (err) {
      await conn.rollback();
      next(err);
    } finally {
      conn.release();
    }
  },

  /**
   * DELETE /api/v1/inscripciones/:id
   * Cancelación lógica — libera el cupo del grupo.
   */
  async cancelar(req, res, next) {
    const conn = await pool.getConnection();
    try {
      const inscripcion = await InscripcionModel.findById(req.params.id);
      if (!inscripcion) {
        return res.status(404).json({ ok: false, message: 'Inscripción no encontrada.' });
      }
      if (inscripcion.estado === 'CANCELADA') {
        return res.status(409).json({ ok: false, message: 'Esta inscripción ya fue cancelada.' });
      }

      await conn.beginTransaction();

      const cancelada = await InscripcionModel.cancelar(req.params.id, conn);
      if (!cancelada) throw new Error('No se pudo cancelar la inscripción.');

      await GrupoModel.updateCupo(inscripcion.grupo_id, -1, conn);

      await conn.commit();

      res.json({
        ok:      true,
        message: `Inscripción en "${inscripcion.clave_grupo}" cancelada correctamente.`,
      });

    } catch (err) {
      await conn.rollback();
      next(err);
    } finally {
      conn.release();
    }
  },

  /**
   * GET /api/v1/inscripciones/horario/:alumno_id?ciclo=2025-1
   * Devuelve el horario final estructurado del alumno.
   */
  async getHorario(req, res, next) {
    try {
      const { alumno_id } = req.params;
      const ciclo         = req.query.ciclo;

      if (!ciclo) {
        return res.status(422).json({ ok: false, message: 'El parámetro ?ciclo es requerido.' });
      }

      const alumno = await AlumnoModel.findById(alumno_id);
      if (!alumno) return res.status(404).json({ ok: false, message: 'Alumno no encontrado.' });

      const horario = await InscripcionModel.findHorarioByAlumno(alumno_id, ciclo);

      const totalCreditos = horario.reduce((sum, h) => sum + Number(h.creditos), 0);

      res.json({
        ok:   true,
        data: {
          alumno: {
            id:        alumno.id,
            nombre:    `${alumno.nombre} ${alumno.apellido_p}`,
            matricula: alumno.matricula,
            carrera:   alumno.carrera,
          },
          ciclo_escolar:   ciclo,
          total_materias:  horario.length,
          total_creditos:  totalCreditos,
          clases:          horario,
        },
      });
    } catch (err) { next(err); }
  },
};

module.exports = InscripcionController;

const { pool } = require('../config/db');

const InscripcionModel = {

  /**
   * Obtiene todos los grupos ACTIVOS en los que está inscrito
   * un alumno para un ciclo dado. Incluye los datos de horario
   * necesarios para el algoritmo de validación de empalmes.
   */
  async findGruposActivosByAlumno(alumno_id, ciclo_escolar) {
    const [rows] = await pool.query(
      `SELECT
         g.id,
         g.clave_grupo,
         g.dias_semana,
         g.hora_inicio,
         g.hora_fin,
         g.salon,
         m.nombre AS materia_nombre,
         m.creditos
       FROM inscripciones i
       JOIN grupos   g ON g.id = i.grupo_id
       JOIN materias m ON m.id = g.materia_id
       WHERE i.alumno_id    = ?
         AND i.ciclo_escolar = ?
         AND i.estado        = 'ACTIVA'`,
      [alumno_id, ciclo_escolar]
    );
    return rows;
  },

  /**
   * Horario final del alumno — resultado estructurado.
   * Agrupa la información necesaria para mostrar el horario
   * completo con todos los detalles de cada clase.
   */
  async findHorarioByAlumno(alumno_id, ciclo_escolar) {
    const [rows] = await pool.query(
      `SELECT
         i.id            AS inscripcion_id,
         i.estado,
         i.fecha_inscripcion,
         g.id            AS grupo_id,
         g.clave_grupo,
         g.dias_semana,
         g.hora_inicio,
         g.hora_fin,
         g.salon,
         m.clave         AS materia_clave,
         m.nombre        AS materia_nombre,
         m.creditos,
         CONCAT(ma.nombre, ' ', ma.apellido_p) AS maestro_nombre,
         ma.email        AS maestro_email
       FROM inscripciones i
       JOIN grupos   g  ON g.id  = i.grupo_id
       JOIN materias m  ON m.id  = g.materia_id
       JOIN maestros ma ON ma.id = g.maestro_id
       WHERE i.alumno_id    = ?
         AND i.ciclo_escolar = ?
         AND i.estado        = 'ACTIVA'
       ORDER BY g.hora_inicio, g.dias_semana`,
      [alumno_id, ciclo_escolar]
    );
    return rows;
  },

  /** Verifica si ya existe una inscripción (activa o cancelada) */
  async findByAlumnoGrupoCiclo(alumno_id, grupo_id, ciclo_escolar) {
    const [rows] = await pool.query(
      `SELECT * FROM inscripciones
       WHERE alumno_id = ? AND grupo_id = ? AND ciclo_escolar = ?`,
      [alumno_id, grupo_id, ciclo_escolar]
    );
    return rows[0] || null;
  },

  async create(alumno_id, grupo_id, ciclo_escolar, conn = pool) {
    const [result] = await conn.query(
      `INSERT INTO inscripciones (alumno_id, grupo_id, ciclo_escolar, estado) 
       VALUES (?, ?, ?, 'ACTIVA')
       ON DUPLICATE KEY UPDATE 
          estado = 'ACTIVA', 
          fecha_inscripcion = CURRENT_TIMESTAMP,
          fecha_cancelacion = NULL`,
      [alumno_id, grupo_id, ciclo_escolar]
    );
    
    // Devolvemos el ID de inserción (si es nuevo) o null/0 (si solo se actualizó)
    return result.insertId || null;
  },

  async cancelar(id, conn = pool) {
    const [result] = await conn.query(
      `UPDATE inscripciones
       SET estado = 'CANCELADA', fecha_cancelacion = NOW()
       WHERE id = ? AND estado = 'ACTIVA'`,
      [id]
    );
    return result.affectedRows > 0;
  },

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT i.*,
              g.clave_grupo, g.dias_semana, g.hora_inicio, g.hora_fin,
              m.nombre AS materia_nombre,
              CONCAT(a.nombre, ' ', a.apellido_p) AS alumno_nombre
       FROM inscripciones i
       JOIN grupos   g ON g.id = i.grupo_id
       JOIN materias m ON m.id = g.materia_id
       JOIN alumnos  a ON a.id = i.alumno_id
       WHERE i.id = ?`,
      [id]
    );
    return rows[0] || null;
  },
};

module.exports = InscripcionModel;

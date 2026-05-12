const AlumnoModel = require('../models/alumno.model');

const AlumnoController = {

  async getAll(req, res, next) {
    try {
      const alumnos = await AlumnoModel.findAll();
      res.json({ ok: true, data: alumnos, total: alumnos.length });
    } catch (err) { next(err); }
  },

  async getOne(req, res, next) {
    try {
      const alumno = await AlumnoModel.findById(req.params.id);
      if (!alumno) return res.status(404).json({ ok: false, message: 'Alumno no encontrado.' });
      res.json({ ok: true, data: alumno });
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const alumno = await AlumnoModel.create(req.body);
      res.status(201).json({ ok: true, data: alumno, message: 'Alumno creado correctamente.' });
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const existe = await AlumnoModel.findById(req.params.id);
      if (!existe) return res.status(404).json({ ok: false, message: 'Alumno no encontrado.' });
      const alumno = await AlumnoModel.update(req.params.id, req.body);
      res.json({ ok: true, data: alumno, message: 'Alumno actualizado.' });
    } catch (err) { next(err); }
  },

  async remove(req, res, next) {
    try {
      const ok = await AlumnoModel.delete(req.params.id);
      if (!ok) return res.status(404).json({ ok: false, message: 'Alumno no encontrado.' });
      res.json({ ok: true, message: 'Alumno dado de baja correctamente.' });
    } catch (err) { next(err); }
  },
};

module.exports = AlumnoController;

const MateriaModel = require('../models/materia.model');

const MateriaController = {

  async getAll(req, res, next) {
    try {
      const materias = await MateriaModel.findAll();
      res.json({ ok: true, data: materias, total: materias.length });
    } catch (err) { next(err); }
  },

  async getOne(req, res, next) {
    try {
      const materia = await MateriaModel.findById(req.params.id);
      if (!materia) return res.status(404).json({ ok: false, message: 'Materia no encontrada.' });
      res.json({ ok: true, data: materia });
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const materia = await MateriaModel.create(req.body);
      res.status(201).json({ ok: true, data: materia, message: 'Materia creada correctamente.' });
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const existe = await MateriaModel.findById(req.params.id);
      if (!existe) return res.status(404).json({ ok: false, message: 'Materia no encontrada.' });
      const materia = await MateriaModel.update(req.params.id, req.body);
      res.json({ ok: true, data: materia, message: 'Materia actualizada.' });
    } catch (err) { next(err); }
  },

  async remove(req, res, next) {
    try {
      const ok = await MateriaModel.delete(req.params.id);
      if (!ok) return res.status(404).json({ ok: false, message: 'Materia no encontrada.' });
      res.json({ ok: true, message: 'Materia dada de baja correctamente.' });
    } catch (err) { next(err); }
  },
};

module.exports = MateriaController;

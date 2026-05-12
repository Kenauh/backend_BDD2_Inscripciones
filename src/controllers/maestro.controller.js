const MaestroModel = require('../models/maestro.model');

const MaestroController = {

  async getAll(req, res, next) {
    try {
      const maestros = await MaestroModel.findAll();
      res.json({ ok: true, data: maestros, total: maestros.length });
    } catch (err) { next(err); }
  },

  async getOne(req, res, next) {
    try {
      const maestro = await MaestroModel.findById(req.params.id);
      if (!maestro) return res.status(404).json({ ok: false, message: 'Maestro no encontrado.' });
      res.json({ ok: true, data: maestro });
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const maestro = await MaestroModel.create(req.body);
      res.status(201).json({ ok: true, data: maestro, message: 'Maestro creado correctamente.' });
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const existe = await MaestroModel.findById(req.params.id);
      if (!existe) return res.status(404).json({ ok: false, message: 'Maestro no encontrado.' });
      const maestro = await MaestroModel.update(req.params.id, req.body);
      res.json({ ok: true, data: maestro, message: 'Maestro actualizado.' });
    } catch (err) { next(err); }
  },

  async remove(req, res, next) {
    try {
      const ok = await MaestroModel.delete(req.params.id);
      if (!ok) return res.status(404).json({ ok: false, message: 'Maestro no encontrado.' });
      res.json({ ok: true, message: 'Maestro dado de baja correctamente.' });
    } catch (err) { next(err); }
  },
};

module.exports = MaestroController;

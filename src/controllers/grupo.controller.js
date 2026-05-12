const GrupoModel = require('../models/grupo.model');

const GrupoController = {

  async getAll(req, res, next) {
    try {
      // Permite filtrar: GET /grupos?ciclo=2025-1
      const grupos = await GrupoModel.findAll(req.query.ciclo || null);
      res.json({ ok: true, data: grupos, total: grupos.length });
    } catch (err) { next(err); }
  },

  async getOne(req, res, next) {
    try {
      const grupo = await GrupoModel.findById(req.params.id);
      if (!grupo) return res.status(404).json({ ok: false, message: 'Grupo no encontrado.' });
      res.json({ ok: true, data: grupo });
    } catch (err) { next(err); }
  },

  async create(req, res, next) {
    try {
      const grupo = await GrupoModel.create(req.body);
      res.status(201).json({ ok: true, data: grupo, message: 'Grupo creado correctamente.' });
    } catch (err) { next(err); }
  },

  async update(req, res, next) {
    try {
      const existe = await GrupoModel.findById(req.params.id);
      if (!existe) return res.status(404).json({ ok: false, message: 'Grupo no encontrado.' });
      const grupo = await GrupoModel.update(req.params.id, req.body);
      res.json({ ok: true, data: grupo, message: 'Grupo actualizado.' });
    } catch (err) { next(err); }
  },

  async remove(req, res, next) {
    try {
      const ok = await GrupoModel.delete(req.params.id);
      if (!ok) return res.status(404).json({ ok: false, message: 'Grupo no encontrado.' });
      res.json({ ok: true, message: 'Grupo dado de baja correctamente.' });
    } catch (err) { next(err); }
  },
};

module.exports = GrupoController;

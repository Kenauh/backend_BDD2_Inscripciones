// ── alumno.routes.js ─────────────────────────────────────────
const { Router }   = require('express');
const { body }     = require('express-validator');
const validate     = require('../middlewares/validate');
const ctrl         = require('../controllers/alumno.controller');

const router = Router();

const rules = [
  body('matricula').notEmpty().withMessage('La matrícula es requerida.'),
  body('nombre').notEmpty().withMessage('El nombre es requerido.'),
  body('apellido_p').notEmpty().withMessage('El apellido paterno es requerido.'),
  body('email').isEmail().withMessage('Email inválido.'),
  body('carrera').notEmpty().withMessage('La carrera es requerida.'),
  body('semestre').isInt({ min: 1, max: 12 }).withMessage('Semestre debe ser entre 1 y 12.'),
];

router.get('/',     ctrl.getAll);
router.get('/:id',  ctrl.getOne);
router.post('/',    rules, validate, ctrl.create);
router.put('/:id',  rules, validate, ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;

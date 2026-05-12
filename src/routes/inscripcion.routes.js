const { Router } = require('express');
const { body }   = require('express-validator');
const validate   = require('../middlewares/validate');
const ctrl       = require('../controllers/inscripcion.controller');

const router = Router();

const rulesInscribir = [
  body('alumno_id').isInt({ min: 1 }).withMessage('alumno_id inválido.'),
  body('grupo_id').isInt({ min: 1 }).withMessage('grupo_id inválido.'),
  body('ciclo_escolar').notEmpty().withMessage('El ciclo escolar es requerido.'),
];

// Horario del alumno:  GET /inscripciones/horario/5?ciclo=2025-1
router.get('/horario/:alumno_id', ctrl.getHorario);

// Inscribir alumno a grupo
router.post('/', rulesInscribir, validate, ctrl.inscribir);

// Cancelar inscripción
router.delete('/:id', ctrl.cancelar);

module.exports = router;

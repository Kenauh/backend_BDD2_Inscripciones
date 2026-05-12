const { Router } = require('express');
const { body }   = require('express-validator');
const validate   = require('../middlewares/validate');
const ctrl       = require('../controllers/grupo.controller');

const router = Router();

const DIAS_VALIDOS = ['LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'];

const rules = [
  body('clave_grupo').notEmpty().withMessage('La clave del grupo es requerida.'),
  body('materia_id').isInt({ min: 1 }).withMessage('materia_id inválido.'),
  body('maestro_id').isInt({ min: 1 }).withMessage('maestro_id inválido.'),
  body('ciclo_escolar').notEmpty().withMessage('El ciclo escolar es requerido.'),
  body('cupo_maximo').isInt({ min: 1 }).withMessage('El cupo máximo debe ser al menos 1.'),
  body('dias_semana')
    .notEmpty()
    .withMessage('Los días son requeridos.')
    .custom((val) => {
      const dias = val.split(',').map(d => d.trim().toUpperCase());
      return dias.every(d => DIAS_VALIDOS.includes(d));
    })
    .withMessage(`Los días deben ser alguno de: ${DIAS_VALIDOS.join(', ')}`),
  body('hora_inicio')
    .matches(/^\d{2}:\d{2}(:\d{2})?$/)
    .withMessage('hora_inicio debe tener formato HH:MM'),
  body('hora_fin')
    .matches(/^\d{2}:\d{2}(:\d{2})?$/)
    .withMessage('hora_fin debe tener formato HH:MM'),
  body('salon').notEmpty().withMessage('El salón es requerido.'),
];

router.get('/',      ctrl.getAll);       // Acepta ?ciclo=2025-1
router.get('/:id',   ctrl.getOne);
router.post('/',     rules, validate, ctrl.create);
router.put('/:id',   rules, validate, ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;

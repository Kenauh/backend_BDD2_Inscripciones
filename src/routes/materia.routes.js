const { Router } = require('express');
const { body }   = require('express-validator');
const validate   = require('../middlewares/validate');
const ctrl       = require('../controllers/materia.controller');

const router = Router();

const rules = [
  body('clave').notEmpty().withMessage('La clave de materia es requerida.'),
  body('nombre').notEmpty().withMessage('El nombre es requerido.'),
  body('creditos').isInt({ min: 1, max: 20 }).withMessage('Los créditos deben ser entre 1 y 20.'),
];

router.get('/',      ctrl.getAll);
router.get('/:id',   ctrl.getOne);
router.post('/',     rules, validate, ctrl.create);
router.put('/:id',   rules, validate, ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;

const { Router } = require('express');
const { body }   = require('express-validator');
const validate   = require('../middlewares/validate');
const ctrl       = require('../controllers/maestro.controller');

const router = Router();

const rules = [
  body('clave_empleado').notEmpty().withMessage('La clave de empleado es requerida.'),
  body('nombre').notEmpty().withMessage('El nombre es requerido.'),
  body('apellido_p').notEmpty().withMessage('El apellido paterno es requerido.'),
  body('email').isEmail().withMessage('Email inválido.'),
];

router.get('/',      ctrl.getAll);
router.get('/:id',   ctrl.getOne);
router.post('/',     rules, validate, ctrl.create);
router.put('/:id',   rules, validate, ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;

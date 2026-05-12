const { validationResult } = require('express-validator');

/**
 * Middleware reutilizable: ejecuta tras los array de validadores
 * de express-validator y responde 422 si hay errores.
 *
 * Uso en rutas:
 *   router.post('/', [check('nombre').notEmpty()], validate, controller)
 */
function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      ok:     false,
      errors: errors.array().map(e => ({ field: e.path, message: e.msg })),
    });
  }
  next();
}

module.exports = validate;

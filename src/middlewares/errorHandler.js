/**
 * Middleware de manejo de errores centralizado.
 * Debe registrarse ÚLTIMO en app.js (después de todas las rutas).
 * Captura cualquier error que llegue via next(err).
 */
function errorHandler(err, req, res, _next) {
  console.error(`[ERROR] ${req.method} ${req.originalUrl} →`, err.message);

  // Error de duplicado en MySQL (código 1062)
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      ok:      false,
      message: 'Ya existe un registro con ese valor único.',
      detail:  err.message,
    });
  }

  // Error de FK violada en MySQL (código 1451 / 1452)
  if (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(409).json({
      ok:      false,
      message: 'Conflicto de integridad referencial.',
      detail:  err.message,
    });
  }

  const status = err.status || err.statusCode || 500;
  return res.status(status).json({
    ok:      false,
    message: err.message || 'Error interno del servidor.',
  });
}

module.exports = errorHandler;

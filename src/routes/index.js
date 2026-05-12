const { Router } = require('express');
const router     = Router();

router.use('/alumnos',       require('./alumno.routes'));
router.use('/maestros',      require('./maestro.routes'));
router.use('/materias',      require('./materia.routes'));
router.use('/grupos',        require('./grupo.routes'));
router.use('/inscripciones', require('./inscripcion.routes'));

module.exports = router;

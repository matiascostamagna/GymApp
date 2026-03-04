const express = require('express');
const router = express.Router();
const { getAlumnos, getAlumno, crearAlumno, actualizarPlan } = require('../controllers/alumnosController');

router.get('/', getAlumnos);
router.get('/:id', getAlumno);
router.post('/', crearAlumno);
router.put('/:id/plan', actualizarPlan);

module.exports = router;
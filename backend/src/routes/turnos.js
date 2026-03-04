const express = require('express');
const router = express.Router();
const { getTurnosPorFecha, getReservasAlumno, crearReserva, cancelarReserva } = require('../controllers/turnosController');
const { verificarToken } = require('../middleware/auth');

router.get('/:fecha/disponibles', getTurnosPorFecha);
router.get('/alumno/:alumno_id', getReservasAlumno);
router.post('/reservas', verificarToken, crearReserva);
router.delete('/reservas/:id', verificarToken, cancelarReserva);

module.exports = router;
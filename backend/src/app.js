const dotenv = require('dotenv');
dotenv.config(); // Debe ser lo primero

const express = require('express');
const pool = require('./config/database');
const alumnosRoutes = require('./routes/alumnos');
const turnosRoutes = require('./routes/turnos');
const authRoutes = require('./routes/auth');
const notificationService = require('./services/notificaciones');

const app = express();

app.use(express.json());

app.use('/alumnos', alumnosRoutes);
app.use('/turnos', turnosRoutes);
app.use('/auth', authRoutes);

app.get('/', (req, res) => {
    res.json({ mensaje: 'Servidor funcionando correctamente' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
    notificationService.iniciarCronJobs();
});

module.exports = app;
const pool = require('../config/database');

// Obtener todos los alumnos
const getAlumnos = async (req, res) => {
    try {
        const resultado = await pool.query(
            'SELECT id, nombre, email, telefono, estado, fecha_vencimiento FROM alumnos'
        );
        res.json(resultado.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener un alumno por id
const getAlumno = async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await pool.query(
            'SELECT id, nombre, email, telefono, estado, fecha_vencimiento FROM alumnos WHERE id = $1',
            [id]
        );
        if (resultado.rows.length === 0) {
            return res.status(404).json({ error: 'Alumno no encontrado' });
        }
        res.json(resultado.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Crear un alumno
const crearAlumno = async (req, res) => {
    try {
        const { nombre, email, telefono, password } = req.body;
        const bcrypt = require('bcryptjs');
        const passwordEncriptada = await bcrypt.hash(password, 10);

        const resultado = await pool.query(
            `INSERT INTO alumnos (nombre, email, telefono, password) 
             VALUES ($1, $2, $3, $4) 
             RETURNING id, nombre, email, telefono, estado`,
            [nombre, email, telefono, passwordEncriptada]
        );
        res.status(201).json(resultado.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Actualizar plan de un alumno
const actualizarPlan = async (req, res) => {
    try {
        const { id } = req.params;
        const { plan_id } = req.body;

        // Buscar la duracion del plan
        const plan = await pool.query(
            'SELECT duracion_dias FROM planes WHERE id = $1',
            [plan_id]
        );

        if (plan.rows.length === 0) {
            return res.status(404).json({ error: 'Plan no encontrado' });
        }

        const duracion = plan.rows[0].duracion_dias;
        const fechaInicio = new Date();
        const fechaVencimiento = new Date();
        fechaVencimiento.setDate(fechaVencimiento.getDate() + duracion);

        const resultado = await pool.query(
            `UPDATE alumnos 
             SET plan_id = $1, fecha_inicio = $2, fecha_vencimiento = $3, estado = 'activo'
             WHERE id = $4
             RETURNING id, nombre, email, estado, fecha_vencimiento`,
            [plan_id, fechaInicio, fechaVencimiento, id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({ error: 'Alumno no encontrado' });
        }

        res.json(resultado.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getAlumnos, getAlumno, crearAlumno, actualizarPlan };
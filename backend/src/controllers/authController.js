const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // 1. Buscar el alumno por email
        const resultado = await pool.query(
            `SELECT * FROM alumnos WHERE email = $1`,
            [email]
        );

        if (resultado.rows.length === 0) {
            return res.status(401).json({ error: 'Email o contraseña incorrectos' });
        }

        const alumno = resultado.rows[0];

        // 2. Verificar la contraseña
        const passwordValida = await bcrypt.compare(password, alumno.password);
        if (!passwordValida) {
            return res.status(401).json({ error: 'Email o contraseña incorrectos' });
        }

        // 3. Verificar que el alumno este activo
        if (alumno.estado !== 'activo') {
            return res.status(401).json({ error: 'Tu cuenta no está activa' });
        }

        // 4. Generar el token
        const token = jwt.sign(
            { id: alumno.id, email: alumno.email },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({
            token,
            alumno: {
                id: alumno.id,
                nombre: alumno.nombre,
                email: alumno.email,
                estado: alumno.estado,
                fecha_vencimiento: alumno.fecha_vencimiento
            }
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { login };
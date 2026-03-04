const pool = require('../config/database');

// Obtener turnos disponibles de una fecha
const getTurnosPorFecha = async (req, res) => {
    try {
        const { fecha } = req.params;

        const resultado = await pool.query(
            `SELECT t.id, t.fecha, t.hora, t.cupos_disponibles,
                    COUNT(r.id) AS reservas_realizadas
             FROM turnos t
             LEFT JOIN reservas r ON t.id = r.turno_id AND r.estado = 'confirmada'
             WHERE t.fecha = $1
             GROUP BY t.id
             HAVING t.cupos_disponibles > COUNT(r.id)
             ORDER BY t.hora`,
            [fecha]
        );

        res.json(resultado.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Obtener reservas de un alumno
const getReservasAlumno = async (req, res) => {
    try {
        const { alumno_id } = req.params;

        const resultado = await pool.query(
            `SELECT r.id, r.estado, r.fecha_reserva,
                    t.fecha, t.hora
             FROM reservas r
             JOIN turnos t ON r.turno_id = t.id
             WHERE r.alumno_id = $1 AND r.estado = 'confirmada'
             ORDER BY t.fecha, t.hora`,
            [alumno_id]
        );

        res.json(resultado.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const crearReserva = async (req, res) => {
    try{
        const { alumno_id, turno_id } = req.body;

        const alumno = await pool.query(
            `SELECT estado FROM alumnos WHERE id = $1`,
            [alumno_id]
        );
        if (alumno.rows[0].estado !== 'activo') {
            return res.status(400).json({ error: 'El alumno no está activo' });
        }

        const turno = await pool.query(
            `SELECT fecha, hora, cupos_disponibles FROM turnos WHERE id = $1`,
            [turno_id]
        );

        const fechaHoraTurno = new Date(`${turno.rows[0].fecha.toISOString().split('T')[0]}T${turno.rows[0].hora}`);
        const horasRestantes = (fechaHoraTurno - new Date()) / (1000 * 60 * 60);

        if (horasRestantes < 12) {
            return res.status(400).json({ error: 'No podés reservar con menos de 12 horas de anticipación' });
        }

        const reservaExistente = await pool.query(
            `SELECT r.id FROM reservas r
            JOIN turnos t ON r.turno_id = t.id
            WHERE r.alumno_id = $1
            AND t.fecha = $2
            AND r.estado = 'confirmada'`,
            [alumno_id, turno.rows[0].fecha]
        );
        if (reservaExistente.rows.length > 0) {
            return res.status(400).json({ error: 'Ya tenés una reserva para ese día' });
        }

        const reserva = await pool.query(
            `INSERT INTO reservas (alumno_id, turno_id) VALUES ($1, $2) RETURNING *`,
            [alumno_id, turno_id]
        );

        res.status(201).json(reserva.rows[0]);

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

const cancelarReserva = async (req, res) => {
    try {
        const { id } = req.params;

        const reserva = await pool.query(
            `SELECT estado FROM reservas WHERE id = $1`,
            [id]
        );
        
        if (reserva.rows[0].estado !== 'confirmada') {
            return res.status(400).json({ error: 'La reserva no esta confirmada' });
        }

        const turno = await pool.query(
            `SELECT t.fecha, t.hora
            FROM turnos t
            JOIN reservas r ON t.id = r.turno_id
            WHERE r.id = $1`,
            [id]
        );
        
        const fechaHoraTurno = new Date(`${turno.rows[0].fecha.toISOString().split('T')[0]}T${turno.rows[0].hora}`);
        const horasRestantes = (fechaHoraTurno - new Date()) / (1000 * 60 * 60);
        if (horasRestantes < 12) {
            return res.status(400).json({ error: 'La reserva es en menos de 12 horas'});
        }

        const resultado = await pool.query(
            `UPDATE reservas SET estado = 'cancelada' WHERE id = $1 RETURNING *`,
            [id]
        );

        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message});
    }
}

module.exports = { getTurnosPorFecha, getReservasAlumno, crearReserva, cancelarReserva };
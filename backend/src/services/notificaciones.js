const admin = require('firebase-admin');
const pool = require('../config/database');
const cron = require('node-cron');

// Inicializar Firebase
admin.initializeApp({
    credential: admin.credential.cert(
        require('../config/firebase-credentials.json')
    )
});

// Función para enviar una notificación
const enviarNotificacion = async (token, titulo, mensaje) => {
    try {
        const resultado = await admin.messaging().send({
            token: token,
            notification: {
                title: titulo,
                body: mensaje
            }
        });

        console.log( 'Mensaje enviado correctamente');
    } catch (error) {
        console.error('Error al enviar notificacion', error.message);
    }
};

// Buscar y notificar turnos próximos (18 horas)
const notificarTurnos = async () => {
    try {
        const resultado = await pool.query(
            `SELECT a.nombre, a.token_dispositivo, t.fecha, t.hora
            FROM reservas r
            JOIN alumnos a ON r.alumno_id = a.id
            JOIN turnos t ON r.turno_id = t.id
            WHERE r.estado = 'confirmada'
            AND (t.fecha + t.hora) BETWEEN NOW() AND NOW() + INTERVAL '18 hours'`
        );

        for (const fila of resultado.rows) {
            const titulo = 'Recordatorio de turno';
            const mensaje = `Tenés un turno hoy a las ${fila.hora}`;
            await enviarNotificacion(fila.token_dispositivo, titulo, mensaje);
        }

        console.log( 'Turno notificado' );
    } catch (error) {
        console.error( 'Error al notificar turno', error.message);
    }
};

// Buscar y notificar planes por vencer (7 días)
const notificarVencimientos = async () => {
    try {
        const resultado = await pool.query(
            `SELECT nombre, token_dispositivo, fecha_vencimiento
            FROM alumnos
            WHERE estado = 'activo'
            AND fecha_vencimiento BETWEEN NOW() AND NOW() + INTERVAL '7 days'`
        );

        for (const fila of resultado.rows) {
            const titulo = 'Tu plan está por vencer';
            const mensaje = `Tu plan vence el ${fila.fecha_vencimiento}`;
            await enviarNotificacion(fila.token_dispositivo, titulo, mensaje);
        }

        console.log( 'Vencimiento notificado' );
    } catch (error) {
        console.error( 'Error al notificar vencimiento', error.message);
    }
};

// Programar las tareas
const iniciarCronJobs = () => {
    try {
        cron.schedule('0 * * * *', () => {
            notificarTurnos();
        });

        cron.schedule('0 8 * * *', () => {
            notificarVencimientos();
        });

        console.log( 'Notificaiones programadas' );
    } catch (error) {
        console.error( 'Error al programar notificaciones', error.message);
    }
};

module.exports = { iniciarCronJobs };
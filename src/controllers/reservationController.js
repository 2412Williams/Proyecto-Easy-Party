// src/controllers/reservationController.js
const { Reserva, Servicio, Proveedor, Disponibilidad } = require('../models');

// RF10 — CU08 Solicitar reserva (incluye CU16: verificar disponibilidad)
async function solicitarReserva(req, res) {
    try {
        const { id_servicio, fecha_evento, tipo_evento, invitados, lugar, detalles } = req.body;

        // RN07: datos mínimos obligatorios
        if (!id_servicio || !fecha_evento) {
            return res.status(400).json({ error: 'El servicio y la fecha del evento son obligatorios.' });
        }

        const servicio = await Servicio.findOne({
            where: { id_servicio, activo: true },
            include: [{ model: Proveedor, where: { estado_aprobacion: 'aprobado' } }],
        });
        if (!servicio) {
            return res.status(404).json({ error: 'El servicio no existe o no está disponible.' });
        }

        // CU16: verificar disponibilidad de la fecha
        const bloqueo = await Disponibilidad.findOne({
            where: { id_proveedor: servicio.id_proveedor, fecha: fecha_evento, estado: 'reservado' },
        });
        if (bloqueo) {
            return res.status(409).json({ error: 'El proveedor no está disponible en esa fecha. Elija otra fecha.' });
        }

        const reserva = await Reserva.create({
            id_cliente: req.usuario.id_usuario,
            id_servicio,
            fecha_evento,
            tipo_evento,
            invitados,
            lugar,
            detalles,
        });

        // RF17 (Could have): aquí se dispararía el correo de notificación al proveedor (CU17).

        return res.status(201).json({ mensaje: 'Solicitud enviada. Queda pendiente de respuesta del proveedor.', reserva });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al enviar la solicitud de reserva.' });
    }
}

// RF12 — CU10 Consultar estado de solicitudes (del cliente autenticado)
async function misSolicitudes(req, res) {
    try {
        const solicitudes = await Reserva.findAll({
            where: { id_cliente: req.usuario.id_usuario },
            include: [{ model: Servicio, include: [Proveedor] }],
            order: [['fecha_creacion', 'DESC']],
        });
        if (solicitudes.length === 0) {
            return res.json({ mensaje: 'Aún no tienes solicitudes registradas.', solicitudes: [] });
        }
        return res.json({ solicitudes });
    } catch (error) {
        return res.status(500).json({ error: 'Error al consultar tus solicitudes.' });
    }
}

module.exports = { solicitarReserva, misSolicitudes };

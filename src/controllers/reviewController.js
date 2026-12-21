// src/controllers/reviewController.js
const { Reserva, Resena, Servicio, Proveedor } = require('../models');

async function recalcularPromedio(id_proveedor) {
    const servicios = await Servicio.findAll({ where: { id_proveedor }, attributes: ['id_servicio'] });
    const idsServicio = servicios.map(s => s.id_servicio);
    const reservas = await Reserva.findAll({ where: { id_servicio: idsServicio }, attributes: ['id_reserva'] });
    const idsReserva = reservas.map(r => r.id_reserva);
    const resenas = await Resena.findAll({ where: { id_reserva: idsReserva } });

    const promedio = resenas.length
        ? resenas.reduce((acc, r) => acc + r.calificacion, 0) / resenas.length
        : 0;
    await Proveedor.update({ promedio_calificacion: promedio.toFixed(1) }, { where: { id_proveedor } });
}

async function crearResena(req, res) {
    try {
        const { calificacion, comentario } = req.body;
        if (!calificacion || calificacion < 1 || calificacion > 5) {
            return res.status(400).json({ error: 'La calificación debe ser un número entre 1 y 5.' });
        }

        const reserva = await Reserva.findOne({
            where: { id_reserva: req.params.id, id_cliente: req.usuario.id_usuario },
            include: [{ model: Servicio }],
        });
        if (!reserva) return res.status(404).json({ error: 'Reserva no encontrada.' });

        if (reserva.estado !== 'aceptada') {
            return res.status(409).json({ error: 'Solo puedes reseñar servicios de reservas aceptadas.' });
        }

        const existente = await Resena.findOne({ where: { id_reserva: reserva.id_reserva } });
        if (existente) {
            return res.status(409).json({ error: 'Ya registraste una reseña para esta reserva.' });
        }

        const resena = await Resena.create({ id_reserva: reserva.id_reserva, calificacion, comentario });
        await recalcularPromedio(reserva.Servicio.id_proveedor);

        return res.status(201).json({ mensaje: 'Reseña registrada. ¡Gracias por tu opinión!', resena });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al registrar la reseña.' });
    }
}

async function eliminarResena(req, res) {
    try {
        const resena = await Resena.findByPk(req.params.id);
        if (!resena) return res.status(404).json({ error: 'Reseña no encontrada.' });
        const reservaAsociada = await Reserva.findByPk(resena.id_reserva, { include: Servicio });
        const id_proveedor = reservaAsociada.Servicio.id_proveedor;
        await resena.destroy();
        await recalcularPromedio(id_proveedor);
        return res.json({ mensaje: 'Reseña eliminada.' });
    } catch (error) {
        return res.status(500).json({ error: 'Error al eliminar la reseña.' });
    }
}

module.exports = { crearResena, eliminarResena };

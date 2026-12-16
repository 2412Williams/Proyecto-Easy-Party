// src/controllers/providerController.js
const { Proveedor, Servicio, CategoriaServicio, Disponibilidad, Reserva, Usuario } = require('../models');

// Helper: obtiene el registro de Proveedor del usuario autenticado (RN05: solo su propia cuenta)
async function obtenerMiProveedor(req, res) {
    const proveedor = await Proveedor.findOne({ where: { id_usuario: req.usuario.id_usuario } });
    if (!proveedor) {
        res.status(404).json({ error: 'No se encontró un perfil de proveedor para esta cuenta.' });
        return null;
    }
    return proveedor;
}

// RF08 — CU06 Gestionar perfil y servicios: actualizar datos del perfil
async function actualizarPerfil(req, res) {
    const proveedor = await obtenerMiProveedor(req, res);
    if (!proveedor) return;
    try {
        const { nombre_negocio, descripcion, ubicacion } = req.body;
        if (nombre_negocio === '' ) {
            return res.status(400).json({ error: 'El nombre del negocio no puede quedar vacío.' });
        }
        await proveedor.update({
            nombre_negocio: nombre_negocio ?? proveedor.nombre_negocio,
            descripcion: descripcion ?? proveedor.descripcion,
            ubicacion: ubicacion ?? proveedor.ubicacion,
        });
        return res.json({ mensaje: 'Perfil actualizado correctamente.', proveedor });
    } catch (error) {
        return res.status(500).json({ error: 'Error al actualizar el perfil.' });
    }
}

// RF08 — crear un servicio nuevo
async function crearServicio(req, res) {
    const proveedor = await obtenerMiProveedor(req, res);
    if (!proveedor) return;
    try {
        const { id_categoria, nombre, descripcion, precio } = req.body;
        if (!id_categoria || !nombre || precio === undefined || isNaN(Number(precio))) {
            return res.status(400).json({ error: 'Categoría, nombre y precio numérico son obligatorios.' });
        }
        const servicio = await Servicio.create({
            id_proveedor: proveedor.id_proveedor, id_categoria, nombre, descripcion, precio,
        });
        return res.status(201).json({ mensaje: 'Servicio creado.', servicio });
    } catch (error) {
        return res.status(500).json({ error: 'Error al crear el servicio.' });
    }
}

// RF08 — editar o desactivar un servicio propio
async function actualizarServicio(req, res) {
    const proveedor = await obtenerMiProveedor(req, res);
    if (!proveedor) return;
    try {
        const servicio = await Servicio.findOne({
            where: { id_servicio: req.params.id, id_proveedor: proveedor.id_proveedor },
        });
        if (!servicio) return res.status(404).json({ error: 'Servicio no encontrado.' });

        const { nombre, descripcion, precio, activo } = req.body;
        if (precio !== undefined && isNaN(Number(precio))) {
            return res.status(400).json({ error: 'El precio debe ser numérico.' });
        }
        await servicio.update({
            nombre: nombre ?? servicio.nombre,
            descripcion: descripcion ?? servicio.descripcion,
            precio: precio ?? servicio.precio,
            activo: activo ?? servicio.activo, // A2: al desactivar, deja de verse en el catálogo
        });
        return res.json({ mensaje: 'Servicio actualizado.', servicio });
    } catch (error) {
        return res.status(500).json({ error: 'Error al actualizar el servicio.' });
    }
}

// RF09 — CU07 Gestionar disponibilidad
async function actualizarDisponibilidad(req, res) {
    const proveedor = await obtenerMiProveedor(req, res);
    if (!proveedor) return;
    try {
        const { fecha, estado } = req.body; // estado: 'disponible' | 'reservado'
        if (!fecha || !['disponible', 'reservado'].includes(estado)) {
            return res.status(400).json({ error: 'Fecha y estado (disponible/reservado) son obligatorios.' });
        }

        // Si la fecha tiene una solicitud aceptada, no se puede liberar (flujo alterno del CU07)
        const reservaAceptada = await Reserva.findOne({
            where: { fecha_evento: fecha, estado: 'aceptada' },
            include: [{ association: 'Servicio', where: { id_proveedor: proveedor.id_proveedor } }],
        });
        if (reservaAceptada && estado === 'disponible') {
            return res.status(409).json({ error: 'Esta fecha tiene una solicitud aceptada y debe permanecer ocupada.' });
        }

        const [registro] = await Disponibilidad.findOrCreate({
            where: { id_proveedor: proveedor.id_proveedor, fecha },
            defaults: { estado },
        });
        if (registro.estado !== estado) await registro.update({ estado });

        return res.json({ mensaje: 'Disponibilidad actualizada.', disponibilidad: registro });
    } catch (error) {
        return res.status(500).json({ error: 'Error al actualizar la disponibilidad.' });
    }
}

// RF11 — CU09 Atender solicitud: listar solicitudes recibidas
async function listarSolicitudesRecibidas(req, res) {
    const proveedor = await obtenerMiProveedor(req, res);
    if (!proveedor) return;
    try {
        const solicitudes = await Reserva.findAll({
            include: [
                { association: 'Servicio', where: { id_proveedor: proveedor.id_proveedor } },
                { association: 'cliente', attributes: ['nombre', 'apellido', 'correo', 'telefono'] },
            ],
            order: [['fecha_creacion', 'DESC']],
        });
        return res.json({ solicitudes });
    } catch (error) {
        return res.status(500).json({ error: 'Error al consultar las solicitudes.' });
    }
}

// RF11 — CU09 Atender solicitud: aceptar o rechazar
async function responderSolicitud(req, res) {
    const proveedor = await obtenerMiProveedor(req, res);
    if (!proveedor) return;
    try {
        const { decision, motivo } = req.body; // decision: 'aceptada' | 'rechazada'
        if (!['aceptada', 'rechazada'].includes(decision)) {
            return res.status(400).json({ error: 'La decisión debe ser "aceptada" o "rechazada".' });
        }

        const reserva = await Reserva.findOne({
            where: { id_reserva: req.params.id },
            include: [{ association: 'Servicio', where: { id_proveedor: proveedor.id_proveedor } }],
        });
        if (!reserva) return res.status(404).json({ error: 'Solicitud no encontrada.' });
        if (reserva.estado !== 'pendiente') {
            return res.status(409).json({ error: 'Esta solicitud ya fue respondida.' });
        }

        if (decision === 'aceptada') {
            // Verifica que la fecha no haya sido aceptada por otra solicitud mientras tanto
            const conflicto = await Reserva.findOne({
                where: { fecha_evento: reserva.fecha_evento, estado: 'aceptada' },
                include: [{ association: 'Servicio', where: { id_proveedor: proveedor.id_proveedor } }],
            });
            if (conflicto) {
                return res.status(409).json({ error: 'Ya existe una solicitud aceptada para esa fecha. Rechace esta solicitud.' });
            }
            await Disponibilidad.upsert({
                id_proveedor: proveedor.id_proveedor, fecha: reserva.fecha_evento, estado: 'reservado',
            });
        }

        await reserva.update({ estado: decision, motivo_rechazo: decision === 'rechazada' ? (motivo || '') : null });
        // RF17 (Could have): aquí se dispararía el envío de correo al cliente (CU17).

        return res.json({ mensaje: `Solicitud ${decision}.`, reserva });
    } catch (error) {
        return res.status(500).json({ error: 'Error al responder la solicitud.' });
    }
}
// RF08 — Listar todos los servicios del proveedor autenticado
async function listarMisServicios(req, res) {
    try {
        const proveedor = await Proveedor.findOne({
            where: { id_usuario: req.usuario.id_usuario }
        });

        if (!proveedor) {
            return res.status(404).json({
                error: 'No se encontró un perfil de proveedor para esta cuenta.'
            });
        }

        const servicios = await Servicio.findAll({
            where: { id_proveedor: proveedor.id_proveedor },
            include: [{ model: CategoriaServicio }],
            order: [['id_servicio', 'DESC']]
        });

        return res.json({ servicios });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: 'Error al consultar tus servicios.'
        });
    }
}

module.exports = {
    actualizarPerfil,
    crearServicio,
    listarMisServicios,
    actualizarServicio,
    actualizarDisponibilidad,
    listarSolicitudesRecibidas,
    responderSolicitud,
};

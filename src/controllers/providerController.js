// src/controllers/providerController.js
const fs = require('fs');
const path = require('path');
const { Proveedor, Servicio, CategoriaServicio, Disponibilidad, Reserva, Usuario, Foto } = require('../models');

async function obtenerMiProveedor(req, res) {
    const proveedor = await Proveedor.findOne({ where: { id_usuario: req.usuario.id_usuario } });
    if (!proveedor) {
        res.status(404).json({ error: 'No se encontró un perfil de proveedor para esta cuenta.' });
        return null;
    }
    return proveedor;
}

// Convierte un link normal de YouTube en uno embebible; si no es de YouTube, lo deja igual
function normalizarVideoUrl(url) {
    if (!url) return url;
    const watch = url.match(/youtube\.com\/watch\?v=([\w-]+)/);
    const corto = url.match(/youtu\.be\/([\w-]+)/);
    const id = (watch && watch[1]) || (corto && corto[1]);
    return id ? `https://www.youtube.com/embed/${id}` : url;
}

async function actualizarPerfil(req, res) {
    const proveedor = await obtenerMiProveedor(req, res);
    if (!proveedor) return;
    try {
        const { nombre_negocio, descripcion, ubicacion, video_url } = req.body;
        if (nombre_negocio === '') {
            return res.status(400).json({ error: 'El nombre del negocio no puede quedar vacío.' });
        }
        await proveedor.update({
            nombre_negocio: nombre_negocio ?? proveedor.nombre_negocio,
            descripcion: descripcion ?? proveedor.descripcion,
            ubicacion: ubicacion ?? proveedor.ubicacion,
            video_url: video_url !== undefined ? normalizarVideoUrl(video_url) : proveedor.video_url,
        });
        return res.json({ mensaje: 'Perfil actualizado correctamente.', proveedor });
    } catch (error) {
        return res.status(500).json({ error: 'Error al actualizar el perfil.' });
    }
}

// RF08 — subir una foto real del proveedor (multer ya dejó el archivo guardado en disco)
async function subirFoto(req, res) {
    const proveedor = await obtenerMiProveedor(req, res);
    if (!proveedor) return;
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No se recibió ningún archivo de imagen.' });
        }
        const url = `/uploads/proveedores/${req.file.filename}`;
        const totalFotos = await Foto.count({ where: { id_proveedor: proveedor.id_proveedor } });
        const foto = await Foto.create({ id_proveedor: proveedor.id_proveedor, url, orden: totalFotos });
        return res.status(201).json({ mensaje: 'Foto subida correctamente.', foto });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al subir la foto.' });
    }
}

async function eliminarFoto(req, res) {
    const proveedor = await obtenerMiProveedor(req, res);
    if (!proveedor) return;
    try {
        const foto = await Foto.findOne({ where: { id_foto: req.params.id, id_proveedor: proveedor.id_proveedor } });
        if (!foto) return res.status(404).json({ error: 'Foto no encontrada.' });

        const rutaArchivo = path.join(__dirname, '..', '..', 'public', foto.url);
        fs.unlink(rutaArchivo, () => {}); // si el archivo no existe, se ignora el error

        await foto.destroy();
        return res.json({ mensaje: 'Foto eliminada.' });
    } catch (error) {
        return res.status(500).json({ error: 'Error al eliminar la foto.' });
    }
}

async function misFotos(req, res) {
    const proveedor = await obtenerMiProveedor(req, res);
    if (!proveedor) return;
    const fotos = await Foto.findAll({ where: { id_proveedor: proveedor.id_proveedor }, order: [['orden', 'ASC']] });
    return res.json({ fotos });
}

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
            activo: activo ?? servicio.activo,
        });
        return res.json({ mensaje: 'Servicio actualizado.', servicio });
    } catch (error) {
        return res.status(500).json({ error: 'Error al actualizar el servicio.' });
    }
}

async function actualizarDisponibilidad(req, res) {
    const proveedor = await obtenerMiProveedor(req, res);
    if (!proveedor) return;
    try {
        const { fecha, estado } = req.body;
        if (!fecha || !['disponible', 'reservado'].includes(estado)) {
            return res.status(400).json({ error: 'Fecha y estado (disponible/reservado) son obligatorios.' });
        }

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

async function responderSolicitud(req, res) {
    const proveedor = await obtenerMiProveedor(req, res);
    if (!proveedor) return;
    try {
        const { decision, motivo } = req.body;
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

        return res.json({ mensaje: `Solicitud ${decision}.`, reserva });
    } catch (error) {
        return res.status(500).json({ error: 'Error al responder la solicitud.' });
    }
}

module.exports = {
    actualizarPerfil, crearServicio, actualizarServicio,
    actualizarDisponibilidad, listarSolicitudesRecibidas, responderSolicitud,
    subirFoto, eliminarFoto, misFotos,
};

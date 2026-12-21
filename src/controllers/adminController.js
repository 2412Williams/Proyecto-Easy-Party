// src/controllers/adminController.js
const { Proveedor, Usuario, Reserva, Servicio, CategoriaServicio, Resena } = require('../models');
const { fn, col } = require('sequelize');

async function listarProveedoresPendientes(req, res) {
    try {
        const pendientes = await Proveedor.findAll({
            where: { estado_aprobacion: 'pendiente' },
            include: [{ model: Usuario, attributes: ['nombre', 'apellido', 'correo', 'telefono'] }],
        });
        return res.json({ pendientes });
    } catch (error) {
        return res.status(500).json({ error: 'Error al consultar proveedores pendientes.' });
    }
}

async function decidirProveedor(req, res) {
    try {
        const { decision, motivo } = req.body;
        if (!['aprobado', 'rechazado'].includes(decision)) {
            return res.status(400).json({ error: 'La decisión debe ser "aprobado" o "rechazado".' });
        }
        const proveedor = await Proveedor.findByPk(req.params.id);
        if (!proveedor) return res.status(404).json({ error: 'Proveedor no encontrado.' });

        await proveedor.update({
            estado_aprobacion: decision,
            motivo_rechazo: decision === 'rechazado' ? (motivo || '') : null,
        });

        return res.json({ mensaje: `Proveedor ${decision}.`, proveedor });
    } catch (error) {
        return res.status(500).json({ error: 'Error al procesar la decisión.' });
    }
}

async function reportes(req, res) {
    try {
        const [totalClientes, totalProveedoresAprobados, totalPendientes] = await Promise.all([
            Usuario.count({ where: { tipo: 'cliente' } }),
            Proveedor.count({ where: { estado_aprobacion: 'aprobado' } }),
            Proveedor.count({ where: { estado_aprobacion: 'pendiente' } }),
        ]);

        const reservasPorEstado = await Reserva.findAll({
            attributes: ['estado', [fn('COUNT', col('id_reserva')), 'total']],
            group: ['estado'],
        });

        const categoriasMasSolicitadas = await Servicio.findAll({
            attributes: [[fn('COUNT', col('Servicio.id_servicio')), 'total']],
            include: [{ model: CategoriaServicio, attributes: ['nombre'] }],
            group: ['CategoriaServicio.id_categoria'],
            order: [[fn('COUNT', col('Servicio.id_servicio')), 'DESC']],
            limit: 5,
        });

        const totalResenas = await Resena.count();

        return res.json({
            totalClientes,
            totalProveedoresAprobados,
            totalPendientes,
            reservasPorEstado,
            categoriasMasSolicitadas,
            totalResenas,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al generar el reporte.' });
    }
}

module.exports = { listarProveedoresPendientes, decidirProveedor, reportes };

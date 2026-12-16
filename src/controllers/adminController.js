
// src/controllers/adminController.js
const { Proveedor, Usuario } = require('../models');

// RF15 — CU13 Aprobar proveedor: listar pendientes
async function listarProveedoresPendientes(req, res) {
    try {
        const pendientes = await Proveedor.findAll({
            where: { estado_aprobacion: 'pendiente' },
            include: [{
                model: Usuario,
                attributes: ['nombre', 'apellido', 'correo']
            }],
        });

        return res.json({ pendientes });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: 'Error al consultar proveedores pendientes.'
        });
    }
}

// RF15 — Aprobar o rechazar proveedor
async function decidirProveedor(req, res) {
    try {
        const { decision } = req.body;

        if (!['aprobado', 'rechazado'].includes(decision)) {
            return res.status(400).json({
                error: 'La decisión debe ser "aprobado" o "rechazado".'
            });
        }

        const proveedor = await Proveedor.findByPk(req.params.id);

        if (!proveedor) {
            return res.status(404).json({
                error: 'Proveedor no encontrado.'
            });
        }

        await proveedor.update({
            estado_aprobacion: decision,
        });

        return res.json({
            mensaje: `Proveedor ${decision}.`,
            proveedor
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: 'Error al procesar la decisión.'
        });
    }
}

module.exports = {
    listarProveedoresPendientes,
    decidirProveedor
};


// src/controllers/catalogController.js
const { Op } = require('sequelize');
const { Proveedor, Usuario, Servicio, CategoriaServicio, Foto, Disponibilidad, Resena } = require('../models');

// RF04 / RF05 / RF06 — CU01 Consultar catálogo, CU02 Buscar y filtrar
// Query params opcionales: nombre, categoria, ubicacion, precio_min, precio_max, fecha
async function listarCatalogo(req, res) {
    try {
        const { nombre, categoria, ubicacion, precio_min, precio_max, fecha } = req.query;

        const whereServicio = { activo: true };
        if (precio_min || precio_max) {
            whereServicio.precio = {};
            if (precio_min) whereServicio.precio[Op.gte] = Number(precio_min);
            if (precio_max) whereServicio.precio[Op.lte] = Number(precio_max);
            // A2: rango de precio inválido
            if (precio_min && precio_max && Number(precio_min) > Number(precio_max)) {
                return res.status(400).json({ error: 'El precio mínimo no puede ser mayor al precio máximo.' });
            }
        }
        if (nombre) whereServicio.nombre = { [Op.like]: `%${nombre}%` };

        const whereProveedor = { estado_aprobacion: 'aprobado' };
        if (ubicacion) whereProveedor.ubicacion = { [Op.like]: `%${ubicacion}%` };

        const includeServicio = {
            model: Servicio,
            where: whereServicio,
            required: true,
            include: [{ model: CategoriaServicio, where: categoria ? { id_categoria: categoria } : undefined, required: !!categoria }],
        };

        const proveedores = await Proveedor.findAll({
            where: whereProveedor,
            include: [includeServicio, { model: Foto, limit: 1 }],
        });

        let resultado = proveedores;

        // Filtrar por fecha disponible (RF06 + verificación básica de disponibilidad)
        if (fecha) {
            const ids = proveedores.map(p => p.id_proveedor);
            const ocupados = await Disponibilidad.findAll({
                where: { id_proveedor: ids, fecha, estado: 'reservado' },
            });
            const idsOcupados = new Set(ocupados.map(d => d.id_proveedor));
            resultado = proveedores.filter(p => !idsOcupados.has(p.id_proveedor));
        }

        if (resultado.length === 0) {
            return res.json({ mensaje: 'No se encontraron proveedores con esos criterios.', proveedores: [] });
        }

        return res.json({ proveedores: resultado });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al consultar el catálogo.' });
    }
}

// RF07 — CU03 Ver perfil del proveedor
async function verPerfilProveedor(req, res) {
    try {
        const { id } = req.params;
        const proveedor = await Proveedor.findOne({
            where: { id_proveedor: id },
            include: [
                { model: Usuario, attributes: ['nombre', 'apellido', 'correo', 'telefono'] },
                { model: Servicio, where: { activo: true }, required: false, include: CategoriaServicio },
                { model: Foto },
                { model: Disponibilidad },
            ],
        });

        if (!proveedor || proveedor.estado_aprobacion !== 'aprobado') {
            return res.status(404).json({ error: 'El perfil no está disponible.' });
        }

        const resenas = await Resena.findAll({
            include: [{
                association: 'Reserva',
                required: true,
                include: [{ association: 'Servicio', where: { id_proveedor: id } }],
            }],
        });

        return res.json({ proveedor, resenas });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al consultar el perfil del proveedor.' });
    }
}

// RF06 — lista de categorías para alimentar el filtro del catálogo
async function listarCategorias(req, res) {
    try {
        const categorias = await CategoriaServicio.findAll({ order: [['nombre', 'ASC']] });
        return res.json({ categorias });
    } catch (error) {
        return res.status(500).json({ error: 'Error al listar categorías.' });
    }
}

module.exports = { listarCatalogo, verPerfilProveedor, listarCategorias };

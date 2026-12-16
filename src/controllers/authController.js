// src/controllers/authController.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Usuario, Proveedor } = require('../models');

// RF01 / RF02 — CU04 Registrarse (cliente o proveedor)
async function registrar(req, res) {
    try {
        const { nombre, apellido, correo, telefono, contrasena, tipo, nombre_negocio, descripcion, ubicacion } = req.body;

        // RN03: validar datos obligatorios
        if (!nombre || !apellido || !correo || !contrasena || !tipo) {
            return res.status(400).json({ error: 'Faltan datos obligatorios.' });
        }
        if (!['cliente', 'proveedor'].includes(tipo)) {
            return res.status(400).json({ error: 'Tipo de cuenta inválido.' });
        }
        if (tipo === 'proveedor' && !nombre_negocio) {
            return res.status(400).json({
                error: 'El nombre del negocio es obligatorio para proveedores.'
            });
        }

        // RN01: no permitir dos cuentas con el mismo correo
        const existente = await Usuario.findOne({ where: { correo } });
        if (existente) {
            return res.status(409).json({ error: 'Ya existe una cuenta registrada con ese correo.' });
        }

        const hash = await bcrypt.hash(contrasena, 10);
        const usuario = await Usuario.create({ nombre, apellido, correo, telefono, contrasena: hash, tipo });

        // Si es proveedor, se crea su registro en estado "pendiente" (RN04)
        if (tipo === 'proveedor') {
            await Proveedor.create({
                id_usuario: usuario.id_usuario,
                nombre_negocio,
                descripcion: descripcion || '',
                ubicacion: ubicacion || '',
            });
        }

        return res.status(201).json({
            mensaje: tipo === 'proveedor'
                ? 'Registro enviado. Tu cuenta de proveedor queda pendiente de aprobación.'
                : 'Cuenta creada correctamente.',
            id_usuario: usuario.id_usuario,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al registrar la cuenta.' });
    }
}

// RF03 — CU05 Iniciar sesión
async function iniciarSesion(req, res) {
    try {
        const { correo, contrasena } = req.body;
        const usuario = await Usuario.findOne({ where: { correo } });
        if (!usuario) {
            return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
        }
        if (usuario.estado === 'inactivo') {
            return res.status(403).json({ error: 'Esta cuenta se encuentra suspendida.' });
        }

        const coincide = await bcrypt.compare(contrasena, usuario.contrasena);
        if (!coincide) {
            return res.status(401).json({ error: 'Correo o contraseña incorrectos.' });
        }

        const token = jwt.sign(
            { id_usuario: usuario.id_usuario, tipo: usuario.tipo },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        return res.json({
            token,
            usuario: {
                id_usuario: usuario.id_usuario,
                nombre: usuario.nombre,
                apellido: usuario.apellido,
                tipo: usuario.tipo,
            },
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Error al iniciar sesión.' });
    }
}

module.exports = { registrar, iniciarSesion };

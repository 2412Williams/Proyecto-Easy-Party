// src/models/Usuario.js
const { DataTypes } = require('sequelize');
const  sequelize  = require('../config/database');
const Usuario = sequelize.define('Usuario', {
    id_usuario: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    nombre: { type: DataTypes.STRING(100), allowNull: false },
    apellido: { type: DataTypes.STRING(100), allowNull: false },
    correo: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    contrasena: { type: DataTypes.STRING(255), allowNull: false }, // se guarda con hash (bcrypt)
    tipo: {
        type: DataTypes.ENUM('cliente', 'proveedor', 'administrador'),
        allowNull: false,
    },
    estado: {
        type: DataTypes.ENUM('activo', 'inactivo'),
        allowNull: false,
        defaultValue: 'activo',
    },
}, {
    tableName: 'usuario',
    timestamps: true,       // crea createdAt / updatedAt automáticamente
    createdAt: 'fecha_registro',
    updatedAt: false,
});

module.exports = Usuario;

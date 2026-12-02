// src/models/Proveedor.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Proveedor = sequelize.define('Proveedor', {
    id_proveedor: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    descripcion: { type: DataTypes.TEXT },
    ubicacion: { type: DataTypes.STRING(150) },
    estado_aprobacion: {
        type: DataTypes.ENUM('pendiente', 'aprobado', 'rechazado'),
        allowNull: false,
        defaultValue: 'pendiente',
    },
}, {
    tableName: 'proveedor',
    timestamps: true,
    createdAt: 'fecha_solicitud',
    updatedAt: false,
});

module.exports = Proveedor;

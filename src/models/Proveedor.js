// src/models/Proveedor.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Proveedor = sequelize.define('Proveedor', {
    id_proveedor: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    nombre_negocio: { type: DataTypes.STRING(150), allowNull: false },
    descripcion: { type: DataTypes.TEXT },
    ubicacion: { type: DataTypes.STRING(150) },
    estado_aprobacion: {
        type: DataTypes.ENUM('pendiente', 'aprobado', 'rechazado'),
        allowNull: false,
        defaultValue: 'pendiente',
    },
    motivo_rechazo: { type: DataTypes.STRING(255) },
    promedio_calificacion: { type: DataTypes.DECIMAL(2, 1), defaultValue: 0 },
    video_url: { type: DataTypes.STRING(255) }, // enlace de YouTube/Vimeo, se embebe en el perfil
}, {
    tableName: 'proveedor',
    timestamps: true,
    createdAt: 'fecha_solicitud',
    updatedAt: false,
});

module.exports = Proveedor;

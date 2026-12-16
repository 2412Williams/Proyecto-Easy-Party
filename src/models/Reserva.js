// src/models/Reserva.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Reserva = sequelize.define('Reserva', {
    id_reserva: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    id_cliente: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    id_servicio: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    fecha_evento: {
        type: DataTypes.DATEONLY,
        allowNull: false,
    },
    tipo_evento: {
        type: DataTypes.STRING(100),
    },
    invitados: {
        type: DataTypes.INTEGER,
    },
    lugar: {
        type: DataTypes.STRING(200),
    },
    detalles: {
        type: DataTypes.TEXT,
    },
    estado: {
        type: DataTypes.ENUM('pendiente', 'aceptada', 'rechazada', 'cancelada'),
        allowNull: false,
        defaultValue: 'pendiente',
    },
    motivo_rechazo: {
        type: DataTypes.TEXT,
        allowNull: true,
    },
}, {
    tableName: 'reserva',
    timestamps: true,
    createdAt: 'fecha_creacion',
    updatedAt: false,
});

module.exports = Reserva;
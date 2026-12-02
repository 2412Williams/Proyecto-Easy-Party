// src/models/Reserva.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Reserva = sequelize.define('Reserva', {
    id_reserva: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    fecha_evento: { type: DataTypes.DATEONLY, allowNull: false },
    estado: {
        type: DataTypes.ENUM('pendiente', 'confirmada', 'rechazada', 'cancelada'),
        allowNull: false,
        defaultValue: 'pendiente',
    },
}, {
    tableName: 'reserva',
    timestamps: true,
    createdAt: 'fecha_creacion',
    updatedAt: false,
});

module.exports = Reserva;

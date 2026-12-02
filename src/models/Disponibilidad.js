// src/models/Disponibilidad.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Disponibilidad = sequelize.define('Disponibilidad', {
    id_disponibilidad: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    fecha: { type: DataTypes.DATEONLY, allowNull: false },
    estado: {
        type: DataTypes.ENUM('disponible', 'reservado'),
        allowNull: false,
        defaultValue: 'disponible',
    },
}, {
    tableName: 'disponibilidad',
    timestamps: false,
    indexes: [
        // RN-001: un proveedor no puede tener dos registros para la misma fecha
        { unique: true, fields: ['id_proveedor', 'fecha'] },
    ],
});

module.exports = Disponibilidad;

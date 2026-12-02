// src/models/Paquete.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Paquete = sequelize.define('Paquete', {
    id_paquete: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    nombre: { type: DataTypes.STRING(150) },
    fecha_evento: { type: DataTypes.DATEONLY, allowNull: false },
}, {
    tableName: 'paquete',
    timestamps: false,
});

module.exports = Paquete;

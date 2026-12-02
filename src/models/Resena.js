// src/models/Resena.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Resena = sequelize.define('Resena', {
    id_resena: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    calificacion: {
        type: DataTypes.TINYINT,
        allowNull: false,
        validate: { min: 1, max: 5 },
    },
    comentario: { type: DataTypes.TEXT },
}, {
    tableName: 'resena',
    timestamps: true,
    createdAt: 'fecha',
    updatedAt: false,
});

module.exports = Resena;

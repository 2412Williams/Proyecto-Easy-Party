// src/models/Foto.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Foto = sequelize.define('Foto', {
    id_foto: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    url: { type: DataTypes.STRING(255), allowNull: false },
    orden: { type: DataTypes.INTEGER, defaultValue: 0 },
}, {
    tableName: 'foto',
    timestamps: false,
});

module.exports = Foto;

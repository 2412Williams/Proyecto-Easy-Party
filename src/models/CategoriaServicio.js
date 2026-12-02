// src/models/CategoriaServicio.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const CategoriaServicio = sequelize.define('CategoriaServicio', {
    id_categoria: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    nombre: { type: DataTypes.STRING(80), allowNull: false, unique: true },
}, {
    tableName: 'categoria_servicio',
    timestamps: false,
});

module.exports = CategoriaServicio;

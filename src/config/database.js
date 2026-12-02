// src/config/database.js
// Conexión única a MySQL usando Sequelize (ORM).
// Sequelize va a leer las entidades (models) y crear/actualizar las tablas
// automáticamente a partir de ellas: no se escribe SQL a mano.

require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
    process.env.DB_NAME || 'easyparty',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || 'Biblioteca2026*',
    {
        host: process.env.DB_HOST || 'localhost',
        dialect: 'mysql',
        logging: false, // true si quieres ver el SQL que genera Sequelize por consola
    }
    
);
module.exports = sequelize;
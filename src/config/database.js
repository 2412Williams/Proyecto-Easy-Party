
// src/config/database.js
require('dotenv').config();

const { Sequelize } = require('sequelize');

let sequelize;

if (process.env.NODE_ENV === 'test') {
    // Base de datos temporal exclusiva para las pruebas
    sequelize = new Sequelize({
        dialect: 'sqlite',
        storage: ':memory:',
        logging: false,
    });
} else {
    // Base de datos MySQL para la aplicación normal
    sequelize = new Sequelize(
        process.env.DB_NAME || 'easyparty',
        process.env.DB_USER || 'root',
        process.env.DB_PASSWORD || '',
        {
            host: process.env.DB_HOST || 'localhost',
            dialect: 'mysql',
            logging: false,
        }
    );
}

module.exports = sequelize;


require('dotenv').config();
const { Sequelize } = require('sequelize');

let sequelize;

if (process.env.NODE_ENV === 'test') {
    sequelize = new Sequelize({
        dialect: 'sqlite',
        storage: ':memory:',
        logging: false,
    });
} else {
    sequelize = new Sequelize(
        process.env.DB_NAME || 'easyparty',
        process.env.DB_USER || 'root',
        process.env.DB_PASSWORD || '',
        {
            host: process.env.DB_HOST || 'localhost',
            port: Number(process.env.DB_PORT || 3306),
            dialect: 'mysql',
            logging: false,
            dialectOptions: {
                ssl: {
                    minVersion: 'TLSv1.2',
                    rejectUnauthorized: true,
                },
            },
        }
    );
}

module.exports = sequelize;

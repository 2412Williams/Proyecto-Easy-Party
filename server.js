// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sincronizarBaseDeDatos } = require('./src/models');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

const PORT = process.env.PORT || 3000;

async function iniciar() {
    try {
        await sincronizarBaseDeDatos();
        console.log('Base de datos sincronizada correctamente (tablas creadas/actualizadas).');

        app.listen(PORT, () => {
            console.log(`Servidor Easy Party corriendo en http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Error al iniciar el servidor:', error);
        process.exit(1);
    }
}

iniciar();

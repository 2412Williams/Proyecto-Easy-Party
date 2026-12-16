// src/app.js
const path = require('path');
const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// Mostrar páginas, estilos e imágenes
app.use(express.static(path.join(__dirname, '..', 'public')));

// Comprobar el estado del servidor
app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Rutas de la API
app.use('/api', require('./routes'));

module.exports = app;

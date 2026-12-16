const express = require('express');
const router = express.Router();
const { verificarToken, requiereRol } = require('../middlewares/auth');
const { listarProveedoresPendientes, decidirProveedor } = require('../controllers/adminController');

router.use(verificarToken, requiereRol('administrador'));

router.get('/proveedores-pendientes', listarProveedoresPendientes);
router.put('/proveedores/:id', decidirProveedor);

module.exports = router;

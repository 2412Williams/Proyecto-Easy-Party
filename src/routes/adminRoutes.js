const express = require('express');
const router = express.Router();
const { verificarToken, requiereRol } = require('../middlewares/auth');
const { listarProveedoresPendientes, decidirProveedor, reportes } = require('../controllers/adminController');
const { eliminarResena } = require('../controllers/reviewController');

router.use(verificarToken, requiereRol('administrador'));

router.get('/proveedores-pendientes', listarProveedoresPendientes);
router.put('/proveedores/:id', decidirProveedor);
router.get('/reportes', reportes);
router.delete('/resenas/:id', eliminarResena);

module.exports = router;

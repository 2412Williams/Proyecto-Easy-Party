const express = require('express');
const router = express.Router();
const { verificarToken, requiereRol } = require('../middlewares/auth');
const {
    actualizarPerfil,
    crearServicio,
    listarMisServicios,
    actualizarServicio,
    actualizarDisponibilidad,
    listarSolicitudesRecibidas,
    responderSolicitud,
} = require('../controllers/providerController');

router.use(verificarToken, requiereRol('proveedor'));

router.put('/perfil', actualizarPerfil);
router.post('/servicios', crearServicio);
router.get('/servicios', listarMisServicios);
router.put('/servicios/:id', actualizarServicio);
router.post('/disponibilidad', actualizarDisponibilidad);
router.get('/solicitudes', listarSolicitudesRecibidas);
router.put('/solicitudes/:id', responderSolicitud);

module.exports = router;

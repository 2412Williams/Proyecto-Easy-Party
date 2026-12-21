const express = require('express');
const router = express.Router();
const { verificarToken, requiereRol } = require('../middlewares/auth');
const upload = require('../middlewares/upload');
const {
    actualizarPerfil, crearServicio, actualizarServicio,
    actualizarDisponibilidad, listarSolicitudesRecibidas, responderSolicitud,
    subirFoto, eliminarFoto, misFotos,
} = require('../controllers/providerController');

router.use(verificarToken, requiereRol('proveedor'));

router.put('/perfil', actualizarPerfil);
router.post('/servicios', crearServicio);
router.put('/servicios/:id', actualizarServicio);
router.post('/disponibilidad', actualizarDisponibilidad);
router.get('/solicitudes', listarSolicitudesRecibidas);
router.put('/solicitudes/:id', responderSolicitud);

router.get('/fotos', misFotos);
router.post('/fotos', upload.single('foto'), subirFoto);
router.delete('/fotos/:id', eliminarFoto);

// Captura errores de multer (ej. archivo muy pesado o tipo inválido) con un mensaje claro
router.use((err, req, res, next) => {
    if (err) return res.status(400).json({ error: err.message || 'Error al procesar el archivo.' });
    next();
});

module.exports = router;

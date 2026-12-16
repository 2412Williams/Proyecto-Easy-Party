const express = require('express');
const router = express.Router();
const { verificarToken, requiereRol } = require('../middlewares/auth');
const { solicitarReserva, misSolicitudes } = require('../controllers/reservationController');

router.use(verificarToken, requiereRol('cliente'));

router.post('/', solicitarReserva);
router.get('/mias', misSolicitudes);

module.exports = router;

const express = require('express');
const router = express.Router();
const { verificarToken, requiereRol } = require('../middlewares/auth');
const { solicitarReserva, misSolicitudes } = require('../controllers/reservationController');
const { crearResena } = require('../controllers/reviewController');

router.use(verificarToken, requiereRol('cliente'));

router.post('/', solicitarReserva);
router.get('/mias', misSolicitudes);
router.post('/:id/resena', crearResena);

module.exports = router;

const express = require('express');
const router = express.Router();

router.use('/auth', require('./authRoutes'));
router.use('/catalogo', require('./catalogRoutes'));
router.use('/proveedor', require('./providerRoutes'));
router.use('/reservas', require('./reservationRoutes'));
router.use('/admin', require('./adminRoutes'));

module.exports = router;

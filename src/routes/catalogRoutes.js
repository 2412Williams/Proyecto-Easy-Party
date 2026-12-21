const express = require('express');
const router = express.Router();
const { listarCatalogo, verPerfilProveedor, listarCategorias } = require('../controllers/catalogController');

router.get('/', listarCatalogo);
router.get('/categorias/lista', listarCategorias);
router.get('/:id', verPerfilProveedor);

module.exports = router;

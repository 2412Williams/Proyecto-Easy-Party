const express = require('express');
const router = express.Router();
const { listarCatalogo, verPerfilProveedor, listarCategorias } = require('../controllers/catalogController');

// Públicas: visitantes y clientes (RN02 — el catálogo es público)
router.get('/', listarCatalogo);
router.get('/categorias/lista', listarCategorias); // antes de '/:id' para que no choque la ruta
router.get('/:id', verPerfilProveedor);

module.exports = router;

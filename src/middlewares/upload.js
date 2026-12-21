// src/middlewares/upload.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const carpetaDestino = path.join(__dirname, '..', '..', 'public', 'uploads', 'proveedores');
fs.mkdirSync(carpetaDestino, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, carpetaDestino),
    filename: (req, file, cb) => {
        const nombreUnico = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
        cb(null, nombreUnico);
    },
});

function filtroImagen(req, file, cb) {
    const tiposValidos = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!tiposValidos.includes(file.mimetype)) {
        return cb(new Error('Solo se permiten imágenes JPG, PNG, WEBP o GIF.'));
    }
    cb(null, true);
}

const upload = multer({
    storage,
    fileFilter: filtroImagen,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB máximo por foto
});

module.exports = upload;

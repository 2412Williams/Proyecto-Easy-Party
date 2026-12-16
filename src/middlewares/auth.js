// src/middlewares/auth.js
const jwt = require('jsonwebtoken');

// Verifica que el usuario tenga un token válido (RN02: acceso autorizado)
function verificarToken(req, res, next) {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'No se proporcionó un token de acceso.' });
    }
    const token = header.split(' ')[1];
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        req.usuario = payload; // { id_usuario, tipo }
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Token inválido o expirado.' });
    }
}

// Restringe el acceso según el rol (tipo) del usuario autenticado
function requiereRol(...rolesPermitidos) {
    return (req, res, next) => {
        if (!req.usuario || !rolesPermitidos.includes(req.usuario.tipo)) {
            return res.status(403).json({ error: 'No tiene permisos para realizar esta acción.' });
        }
        next();
    };
}

module.exports = { verificarToken, requiereRol };

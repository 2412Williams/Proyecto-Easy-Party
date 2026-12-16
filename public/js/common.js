// public/js/common.js
const API = '/api';

function getSesion() {
    const token = localStorage.getItem('ep_token');
    const usuario = JSON.parse(localStorage.getItem('ep_usuario') || 'null');
    return token && usuario ? { token, usuario } : null;
}

function guardarSesion(token, usuario) {
    localStorage.setItem('ep_token', token);
    localStorage.setItem('ep_usuario', JSON.stringify(usuario));
}

function cerrarSesion() {
    localStorage.removeItem('ep_token');
    localStorage.removeItem('ep_usuario');
    window.location.href = 'login.html';
}

// Llama a la API agregando el token si existe. Lanza un error con el mensaje
// del backend si la respuesta no es exitosa.
async function apiFetch(ruta, opciones = {}) {
    const sesion = getSesion();
    const headers = { 'Content-Type': 'application/json', ...(opciones.headers || {}) };
    if (sesion) headers['Authorization'] = `Bearer ${sesion.token}`;

    const res = await fetch(`${API}${ruta}`, { ...opciones, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Ocurrió un error inesperado.');
    return data;
}

// Dibuja el encabezado según si hay sesión y de qué tipo de usuario
function renderHeader(elementoId) {
    const sesion = getSesion();
    const el = document.getElementById(elementoId);
    if (!el) return;

    let enlaces = '<a href="index.html">Catálogo</a>';
    if (sesion) {
        if (sesion.usuario.tipo === 'cliente') enlaces += ' <a href="mis-reservas.html">Mis reservas</a>';
        if (sesion.usuario.tipo === 'proveedor') enlaces += ' <a href="panel-proveedor.html">Mi panel</a>';
        if (sesion.usuario.tipo === 'administrador') enlaces += ' <a href="panel-admin.html">Administración</a>';
        enlaces += ` <span>Hola, ${sesion.usuario.nombre}</span> <button onclick="cerrarSesion()">Cerrar sesión</button>`;
    } else {
        enlaces += ' <a href="login.html">Iniciar sesión</a> <a href="registro.html">Registrarme</a>';
    }

    el.innerHTML = `
        <a class="logo" href="index.html">🎉 Easy Party</a>
        <nav>${enlaces}</nav>
    `;
}

function mostrarMensaje(contenedorId, texto, tipo = 'error') {
    const el = document.getElementById(contenedorId);
    if (!el) return;
    el.innerHTML = `<div class="mensaje ${tipo}">${texto}</div>`;
}

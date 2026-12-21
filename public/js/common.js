const API = '/api';

function getSesion() {
    const token = sessionStorage.getItem('ep_token');
    const usuario = JSON.parse(sessionStorage.getItem('ep_usuario') || 'null');
    return token && usuario ? { token, usuario } : null;
}

function guardarSesion(token, usuario) {
    sessionStorage.setItem('ep_token', token);
    sessionStorage.setItem('ep_usuario', JSON.stringify(usuario));
}

function cerrarSesion() {
    sessionStorage.removeItem('ep_token');
    sessionStorage.removeItem('ep_usuario');
    window.location.href = 'login.html';
}

async function apiFetch(ruta, opciones = {}) {
    const sesion = getSesion();
    const headers = { 'Content-Type': 'application/json', ...(opciones.headers || {}) };
    if (sesion) headers['Authorization'] = `Bearer ${sesion.token}`;

    const res = await fetch(`${API}${ruta}`, { ...opciones, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Ocurrió un error inesperado.');
    return data;
}

function renderHeader(elementoId) {
    const sesion = getSesion();
    const el = document.getElementById(elementoId);
    if (!el) return;

    let enlacesDerecha = '';
    if (sesion) {
        let panel = '';
        if (sesion.usuario.tipo === 'cliente') panel = '<li><a class="dropdown-item" href="mis-reservas.html"><i class="bi bi-calendar-check"></i> Mis reservas</a></li>';
        if (sesion.usuario.tipo === 'proveedor') panel = '<li><a class="dropdown-item" href="panel-proveedor.html"><i class="bi bi-shop"></i> Mi panel</a></li>';
        if (sesion.usuario.tipo === 'administrador') panel = '<li><a class="dropdown-item" href="panel-admin.html"><i class="bi bi-speedometer2"></i> Administración</a></li>';
        enlacesDerecha = `
            <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle d-flex align-items-center gap-1" href="#" role="button" data-bs-toggle="dropdown">
                    <i class="bi bi-person-circle"></i> ${sesion.usuario.nombre}
                </a>
                <ul class="dropdown-menu dropdown-menu-end">
                    ${panel}
                    <li><hr class="dropdown-divider"></li>
                    <li><button class="dropdown-item text-danger" onclick="cerrarSesion()"><i class="bi bi-box-arrow-right"></i> Cerrar sesión</button></li>
                </ul>
            </li>`;
    } else {
        enlacesDerecha = `
            <li class="nav-item"><a class="btn btn-outline-light btn-sm me-2" href="login.html">Iniciar sesión</a></li>
            <li class="nav-item"><a class="btn btn-light btn-sm" style="color:var(--ep-morado);font-weight:600;" href="registro.html">Registrarme</a></li>`;
    }

    el.innerHTML = `
    <nav class="navbar navbar-expand-lg navbar-ep sticky-top">
      <div class="container">
        <a class="navbar-brand" href="index.html">🎉 Easy Party</a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#ep-nav">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="ep-nav">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item"><a class="nav-link" href="index.html"><i class="bi bi-grid"></i> Catálogo</a></li>
          </ul>
          <ul class="navbar-nav align-items-lg-center gap-1">${enlacesDerecha}</ul>
        </div>
      </div>
    </nav>`;
}

function mostrarMensaje(contenedorId, texto, tipo = 'error') {
    const el = document.getElementById(contenedorId);
    if (!el) return;
    const clase = tipo === 'exito' ? 'alert-success' : 'alert-danger';
    el.innerHTML = `<div class="alert ${clase} d-flex align-items-center gap-2" role="alert">
        <i class="bi ${tipo === 'exito' ? 'bi-check-circle' : 'bi-exclamation-triangle'}"></i> ${texto}
    </div>`;
}

function estrellas(valor) {
    const llenas = Math.round(Number(valor) || 0);
    return '<span class="rating-stars">' + '★'.repeat(llenas) + '☆'.repeat(5 - llenas) + '</span>';
}

// Asigna un color consistente a cada categoría de servicio
function claseCategoria(nombre = '') {
    const n = nombre.toLowerCase();
    if (n.includes('salón') || n.includes('salon')) return 'cat-salon';
    if (n.includes('dj')) return 'cat-dj';
    if (n.includes('sonido') || n.includes('ilumina')) return 'cat-sonido';
    if (n.includes('catering') || n.includes('buffet')) return 'cat-catering';
    if (n.includes('decora')) return 'cat-decoracion';
    if (n.includes('foto') || n.includes('video')) return 'cat-foto';
    if (n.includes('animac')) return 'cat-animacion';
    return 'cat-otro';
}

// Imagen de respaldo colorida y consistente cuando el proveedor aún no subió fotos propias
function imagenRespaldo(idProveedor, ancho = 500, alto = 350) {
    const fotos = [
        'photo-1530103862676-de8c9debacb5',
        'photo-1511795409834-ef04bbd61622',
        'photo-1492684223066-81342ee5ff30',
        'photo-1464366400600-7168b8af9bc3'
    ];
    const foto = fotos[Math.abs(Number(idProveedor) || 0) % fotos.length];
    return `https://images.unsplash.com/${foto}?auto=format&fit=crop&w=${ancho}&h=${alto}&q=82`;
}

// Convierte una URL de YouTube (embebida o normal) en una URL embebible segura para <iframe>
function urlVideoEmbebible(url) {
    if (!url) return null;
    if (url.includes('youtube.com/embed/')) return url;
    const watch = url.match(/youtube\.com\/watch\?v=([\w-]+)/);
    const corto = url.match(/youtu\.be\/([\w-]+)/);
    const id = (watch && watch[1]) || (corto && corto[1]);
    return id ? `https://www.youtube.com/embed/${id}` : url;
}

function footerHtml() {
    return `<footer class="ep-footer">
        Easy Party © 2026 — Proyecto académico, Ingeniería de Software I, UNAMBA
    </footer>`;
}

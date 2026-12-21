renderHeader('header');

const idProveedor = new URLSearchParams(window.location.search).get('id');
const sesion = getSesion();
let modalReserva;

function filaServicio(s) {
    const puedeReservar = sesion && sesion.usuario.tipo === 'cliente';
    const nombreCat = s.CategoriaServicio ? s.CategoriaServicio.nombre : '';
    return `
        <div class="servicio-item">
            <div>
                <strong>${s.nombre}</strong>
                <span class="categoria-pill ${claseCategoria(nombreCat)}">${nombreCat}</span>
                <br><small class="text-muted">${s.descripcion || ''}</small>
            </div>
            <div class="text-end">
                <p class="mb-1 fw-bold" style="color:var(--ep-morado)">S/ ${Number(s.precio).toFixed(2)}</p>
                ${puedeReservar
                    ? `<button class="btn btn-ep btn-sm" onclick="seleccionarServicio(${s.id_servicio}, '${s.nombre.replace(/'/g, '')}')"><i class="bi bi-calendar-plus"></i> Reservar</button>`
                    : (!sesion ? `<a href="login.html" class="btn btn-outline-ep btn-sm">Inicia sesión para reservar</a>` : '')}
            </div>
        </div>`;
}

function filaResena(r) {
    return `
        <div class="border-bottom py-2">
            <div>${estrellas(r.calificacion)}</div>
            <p class="mb-0 text-muted">${r.comentario || ''}</p>
        </div>`;
}

function galeriaHtml(proveedor) {
    const fotos = proveedor.Fotos && proveedor.Fotos.length ? proveedor.Fotos : [{ url: imagenRespaldo(proveedor.id_proveedor, 900, 500) }];
    const indicadores = fotos.map((f, i) =>
        `<button type="button" data-bs-target="#carouselPerfil" data-bs-slide-to="${i}" class="${i === 0 ? 'active' : ''}"></button>`).join('');
    const items = fotos.map((f, i) =>
        `<div class="carousel-item ${i === 0 ? 'active' : ''}"><img src="${f.url}" alt="Foto de ${proveedor.nombre_negocio}"></div>`).join('');

    return `
        <div id="carouselPerfil" class="carousel slide ep-carousel mb-4" data-bs-ride="${fotos.length > 1 ? 'carousel' : 'false'}">
            ${fotos.length > 1 ? `<div class="carousel-indicators">${indicadores}</div>` : ''}
            <div class="carousel-inner">${items}</div>
            ${fotos.length > 1 ? `
                <button class="carousel-control-prev" type="button" data-bs-target="#carouselPerfil" data-bs-slide="prev"><span class="carousel-control-prev-icon"></span></button>
                <button class="carousel-control-next" type="button" data-bs-target="#carouselPerfil" data-bs-slide="next"><span class="carousel-control-next-icon"></span></button>
            ` : ''}
        </div>`;
}

function videoHtml(proveedor) {
    const embed = urlVideoEmbebible(proveedor.video_url);
    if (!embed) return '';
    return `
        <h2 class="h5 fw-semibold mb-3"><i class="bi bi-camera-reels"></i> Video de presentación</h2>
        <div class="ep-video-wrapper mb-4"><iframe src="${embed}" allowfullscreen loading="lazy"></iframe></div>`;
}

async function cargarPerfil() {
    try {
        const { proveedor, resenas } = await apiFetch(`/catalogo/${idProveedor}`);
        const servicios = (proveedor.Servicios || []).map(filaServicio).join('') || '<p class="text-muted">Este proveedor aún no publicó servicios.</p>';
        const listaResenas = resenas.length ? resenas.map(filaResena).join('') : '<p class="text-muted">Aún no hay reseñas.</p>';

        document.getElementById('contenido').innerHTML = `
            ${galeriaHtml(proveedor)}
            <div class="perfil-banner">
                <h1>${proveedor.nombre_negocio}</h1>
                <p class="mb-1"><i class="bi bi-geo-alt"></i> ${proveedor.ubicacion || ''}</p>
                <p class="mb-2">${estrellas(proveedor.promedio_calificacion)} <span>(${Number(proveedor.promedio_calificacion || 0).toFixed(1)})</span></p>
                <p class="mb-0 opacity-75">${proveedor.descripcion || ''}</p>
            </div>

            <div class="row g-4">
                <div class="col-lg-8">
                    ${videoHtml(proveedor)}
                    <h2 class="h5 fw-semibold mb-3"><i class="bi bi-list-check"></i> Servicios</h2>
                    ${servicios}
                </div>
                <div class="col-lg-4">
                    <h2 class="h5 fw-semibold mb-3"><i class="bi bi-chat-quote"></i> Reseñas de clientes</h2>
                    <div class="card p-3">${listaResenas}</div>
                </div>
            </div>
        `;
        modalReserva = new bootstrap.Modal(document.getElementById('modalReserva'));
        document.getElementById('form-reserva').addEventListener('submit', enviarReserva);
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

function seleccionarServicio(id, nombre) {
    document.getElementById('id_servicio').value = id;
    document.getElementById('nombre-servicio').textContent = nombre;
    modalReserva.show();
}

async function enviarReserva(e) {
    e.preventDefault();
    const body = {
        id_servicio: Number(document.getElementById('id_servicio').value),
        fecha_evento: document.getElementById('fecha_evento').value,
        tipo_evento: document.getElementById('tipo_evento').value,
        invitados: document.getElementById('invitados').value ? Number(document.getElementById('invitados').value) : null,
        lugar: document.getElementById('lugar').value,
        detalles: document.getElementById('detalles').value,
    };
    try {
        const data = await apiFetch('/reservas', { method: 'POST', body: JSON.stringify(body) });
        modalReserva.hide();
        mostrarMensaje('mensaje', data.mensaje, 'exito');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

cargarPerfil();

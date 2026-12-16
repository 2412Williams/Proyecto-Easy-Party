renderHeader('header');

const idProveedor = new URLSearchParams(window.location.search).get('id');
const sesion = getSesion();

function filaServicio(s) {
    return `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;">
            <div>
                <strong>${s.nombre}</strong> (${s.CategoriaServicio ? s.CategoriaServicio.nombre : ''})<br>
                <small>${s.descripcion || ''}</small>
            </div>
            <div style="text-align:right;">
                <p><strong>S/ ${Number(s.precio).toFixed(2)}</strong></p>
                ${sesion && sesion.usuario.tipo === 'cliente'
                    ? `<button class="btn" onclick="seleccionarServicio(${s.id_servicio}, '${s.nombre.replace(/'/g, '')}')">Reservar</button>`
                    : ''}
            </div>
        </div>`;
}

function filaResena(r) {
    return `<div class="card"><span class="rating">${'★'.repeat(r.calificacion)}${'☆'.repeat(5 - r.calificacion)}</span><p>${r.comentario || ''}</p></div>`;
}

async function cargarPerfil() {
    try {
        const { proveedor, resenas } = await apiFetch(`/catalogo/${idProveedor}`);
        const servicios = (proveedor.Servicios || []).map(filaServicio).join('') || '<p>Este proveedor aún no publicó servicios.</p>';
        const listaResenas = resenas.length ? resenas.map(filaResena).join('') : '<p>Aún no hay reseñas.</p>';

        document.getElementById('contenido').innerHTML = `
            <h1>${proveedor.nombre_negocio}</h1>
            <p>${proveedor.ubicacion || ''}</p>
            <p>${proveedor.descripcion || ''}</p>
            <p class="rating">★ ${Number(proveedor.promedio_calificacion || 0).toFixed(1)}</p>

            <h2>Servicios</h2>
            ${servicios}

            <div class="card" id="form-reserva-box" style="display:none;">
                <h2>Solicitar reserva: <span id="nombre-servicio"></span></h2>
                <form id="form-reserva">
                    <input type="hidden" id="id_servicio">
                    <div class="form-group"><label>Fecha del evento</label><input type="date" id="fecha_evento" required></div>
                    <div class="form-group"><label>Tipo de evento</label><input type="text" id="tipo_evento" placeholder="Cumpleaños, matrimonio, etc."></div>
                    <div class="form-group"><label>Número de invitados</label><input type="number" id="invitados"></div>
                    <div class="form-group"><label>Lugar</label><input type="text" id="lugar"></div>
                    <div class="form-group"><label>Detalles adicionales</label><textarea id="detalles" rows="3"></textarea></div>
                    <button type="submit" class="btn">Enviar solicitud</button>
                </form>
            </div>

            <h2>Reseñas de clientes</h2>
            ${listaResenas}
        `;

        document.getElementById('form-reserva').addEventListener('submit', enviarReserva);
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

function seleccionarServicio(id, nombre) {
    if (!sesion) { window.location.href = 'login.html'; return; }
    document.getElementById('id_servicio').value = id;
    document.getElementById('nombre-servicio').textContent = nombre;
    document.getElementById('form-reserva-box').style.display = 'block';
    document.getElementById('form-reserva-box').scrollIntoView({ behavior: 'smooth' });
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
        mostrarMensaje('mensaje', data.mensaje, 'exito');
        document.getElementById('form-reserva-box').style.display = 'none';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

cargarPerfil();

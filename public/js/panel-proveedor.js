renderHeader('header');
const sesion = getSesion();
if (!sesion || sesion.usuario.tipo !== 'proveedor') window.location.href = 'login.html';

async function cargarCategorias() {
    const { categorias } = await apiFetch('/catalogo/categorias/lista');
    document.getElementById('s-categoria').innerHTML =
        categorias.map(c => `<option value="${c.id_categoria}">${c.nombre}</option>`).join('');
}

function filaServicioPropio(s) {
    return `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;">
            <div><strong>${s.nombre}</strong> — S/ ${Number(s.precio).toFixed(2)}
                 <span class="badge ${s.activo ? 'aceptada' : 'rechazada'}">${s.activo ? 'Activo' : 'Desactivado'}</span></div>
            <button class="btn secundario" onclick="alternarServicio(${s.id_servicio}, ${!s.activo})">
                ${s.activo ? 'Desactivar' : 'Activar'}
            </button>
        </div>`;
}

async function cargarServicios() {
    try {
        const { servicios } = await apiFetch('/proveedor/servicios');

        const cont = document.getElementById('lista-servicios');

        cont.innerHTML = servicios.length
            ? servicios.map(filaServicioPropio).join('')
            : '<p>Aún no has agregado servicios.</p>';

    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

async function alternarServicio(id, nuevoEstado) {
    try {
        await apiFetch(`/proveedor/servicios/${id}`, { method: 'PUT', body: JSON.stringify({ activo: nuevoEstado }) });
        cargarServicios();
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

document.getElementById('form-perfil').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        await apiFetch('/proveedor/perfil', {
            method: 'PUT',
            body: JSON.stringify({
                nombre_negocio: document.getElementById('p-nombre_negocio').value,
                descripcion: document.getElementById('p-descripcion').value,
                ubicacion: document.getElementById('p-ubicacion').value,
            }),
        });
        mostrarMensaje('mensaje', 'Perfil actualizado.', 'exito');
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
});

document.getElementById('form-servicio').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        await apiFetch('/proveedor/servicios', {
            method: 'POST',
            body: JSON.stringify({
                id_categoria: Number(document.getElementById('s-categoria').value),
                nombre: document.getElementById('s-nombre').value,
                descripcion: document.getElementById('s-descripcion').value,
                precio: Number(document.getElementById('s-precio').value),
            }),
        });
        document.getElementById('form-servicio').reset();
        mostrarMensaje('mensaje', 'Servicio agregado.', 'exito');
        cargarServicios();
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
});

document.getElementById('form-disponibilidad').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        await apiFetch('/proveedor/disponibilidad', {
            method: 'POST',
            body: JSON.stringify({
                fecha: document.getElementById('d-fecha').value,
                estado: document.getElementById('d-estado').value,
            }),
        });
        mostrarMensaje('mensaje', 'Disponibilidad actualizada.', 'exito');
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
});

function filaSolicitud(s) {
    const cliente = s.cliente || {};
    const botones = s.estado === 'pendiente' ? `
        <button class="btn" onclick="responder(${s.id_reserva}, 'aceptada')">Aceptar</button>
        <button class="btn peligro" onclick="responder(${s.id_reserva}, 'rechazada')">Rechazar</button>
    ` : '';
    return `
        <div class="card">
            <strong>${cliente.nombre || ''} ${cliente.apellido || ''}</strong> (${cliente.correo || ''})<br>
            Fecha del evento: ${s.fecha_evento} — ${s.tipo_evento || ''} (${s.invitados || '?'} invitados)<br>
            <span class="badge ${s.estado}">${s.estado}</span>
            <div style="margin-top:8px;">${botones}</div>
        </div>`;
}

async function cargarSolicitudes() {
    try {
        const data = await apiFetch('/proveedor/solicitudes');
        document.getElementById('lista-solicitudes').innerHTML =
            data.solicitudes.length ? data.solicitudes.map(filaSolicitud).join('') : '<p>No tienes solicitudes todavía.</p>';
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

async function responder(id, decision) {
    const motivo = decision === 'rechazada' ? prompt('Motivo del rechazo (opcional):') : undefined;
    try {
        await apiFetch(`/proveedor/solicitudes/${id}`, { method: 'PUT', body: JSON.stringify({ decision, motivo }) });
        cargarSolicitudes();
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

cargarCategorias();
cargarServicios();
cargarSolicitudes();

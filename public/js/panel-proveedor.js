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
        <div class="servicio-item">
            <div>
                <strong>${s.nombre}</strong> — <span style="color:var(--ep-morado);font-weight:600;">S/ ${Number(s.precio).toFixed(2)}</span><br>
                <span class="badge ${s.activo ? 'badge-activo' : 'badge-desactivado'}">${s.activo ? 'Activo' : 'Desactivado'}</span>
            </div>
            <button class="btn btn-outline-ep btn-sm" onclick="alternarServicio(${s.id_servicio}, ${!s.activo})">
                ${s.activo ? '<i class="bi bi-eye-slash"></i> Desactivar' : '<i class="bi bi-eye"></i> Activar'}
            </button>
        </div>`;
}

async function cargarServicios() {
    const data = await apiFetch(`/catalogo`);
    const propios = data.proveedores.find(p => p.Usuario && p.Usuario.correo === sesion.usuario.correo);
    const cont = document.getElementById('lista-servicios');
    cont.innerHTML = propios && propios.Servicios.length
        ? propios.Servicios.map(filaServicioPropio).join('')
        : '<p class="text-muted">Aún no has agregado servicios.</p>';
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
        <button class="btn btn-ep btn-sm" onclick="responder(${s.id_reserva}, 'aceptada')"><i class="bi bi-check-lg"></i> Aceptar</button>
        <button class="btn btn-outline-danger btn-sm" onclick="responder(${s.id_reserva}, 'rechazada')"><i class="bi bi-x-lg"></i> Rechazar</button>
    ` : '';
    return `
        <div class="card mb-3 p-3">
            <div class="d-flex justify-content-between flex-wrap gap-2">
                <div>
                    <strong>${cliente.nombre || ''} ${cliente.apellido || ''}</strong>
                    <span class="text-muted small">${cliente.correo || ''} ${cliente.telefono ? '· ' + cliente.telefono : ''}</span><br>
                    <i class="bi bi-calendar3"></i> ${s.fecha_evento} ${s.tipo_evento ? `· ${s.tipo_evento}` : ''} ${s.invitados ? `· ${s.invitados} invitados` : ''}
                </div>
                <span class="badge badge-${s.estado} px-3 py-2 align-self-start">${s.estado}</span>
            </div>
            ${botones ? `<div class="mt-2">${botones}</div>` : ''}
        </div>`;
}

async function cargarSolicitudes() {
    try {
        const data = await apiFetch('/proveedor/solicitudes');
        document.getElementById('lista-solicitudes').innerHTML =
            data.solicitudes.length ? data.solicitudes.map(filaSolicitud).join('') : '<p class="text-muted">No tienes solicitudes todavía.</p>';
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

function filaFoto(f) {
    return `
        <div class="foto-thumb">
            <img src="${f.url}" alt="Foto">
            <button class="btn-eliminar-foto" onclick="eliminarFoto(${f.id_foto})" title="Eliminar"><i class="bi bi-x"></i></button>
        </div>`;
}

async function cargarFotos() {
    try {
        const { fotos } = await apiFetch('/proveedor/fotos');
        document.getElementById('lista-fotos').innerHTML = fotos.length
            ? fotos.map(filaFoto).join('')
            : '<p class="text-muted small">Aún no subiste fotos. ¡Las primeras impresiones importan!</p>';
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

document.getElementById('input-foto').addEventListener('change', async (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;
    const formData = new FormData();
    formData.append('foto', archivo);

    try {
        const sesionActual = getSesion();
        const res = await fetch(`${API}/proveedor/fotos`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${sesionActual.token}` },
            body: formData, // sin Content-Type manual: el navegador arma el boundary del form-data
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'No se pudo subir la foto.');
        mostrarMensaje('mensaje', 'Foto subida correctamente.', 'exito');
        cargarFotos();
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    } finally {
        e.target.value = '';
    }
});

async function eliminarFoto(id) {
    if (!confirm('¿Eliminar esta foto?')) return;
    try {
        await apiFetch(`/proveedor/fotos/${id}`, { method: 'DELETE' });
        cargarFotos();
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

document.getElementById('form-video').addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
        await apiFetch('/proveedor/perfil', {
            method: 'PUT',
            body: JSON.stringify({ video_url: document.getElementById('v-url').value.trim() }),
        });
        mostrarMensaje('mensaje', 'Video guardado. Ya se ve en tu perfil público.', 'exito');
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
});

cargarCategorias();
cargarServicios();
cargarSolicitudes();
cargarFotos();

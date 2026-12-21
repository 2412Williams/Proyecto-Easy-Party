renderHeader('header');
const sesion = getSesion();
if (!sesion || sesion.usuario.tipo !== 'administrador') window.location.href = 'login.html';

function tarjetaStat(icono, numero, etiqueta) {
    return `
    <div class="col-6 col-md-3">
        <div class="stat-card">
            <div class="fs-3" style="color:var(--ep-morado)"><i class="bi ${icono}"></i></div>
            <div class="numero">${numero}</div>
            <div class="etiqueta">${etiqueta}</div>
        </div>
    </div>`;
}

async function cargarReportes() {
    try {
        const r = await apiFetch('/admin/reportes');
        let html = '';
        html += tarjetaStat('bi-people', r.totalClientes, 'Clientes registrados');
        html += tarjetaStat('bi-shop', r.totalProveedoresAprobados, 'Proveedores aprobados');
        html += tarjetaStat('bi-hourglass-split', r.totalPendientes, 'Proveedores pendientes');
        html += tarjetaStat('bi-star', r.totalResenas, 'Reseñas registradas');
        document.getElementById('stats').innerHTML = html;
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

function filaPendiente(p) {
    const u = p.Usuario || {};
    return `
        <div class="card mb-3 p-3">
            <div class="d-flex justify-content-between flex-wrap gap-3">
                <div>
                    <h5 class="mb-1">${p.nombre_negocio}</h5>
                    <p class="mb-1 text-muted small"><i class="bi bi-person"></i> ${u.nombre || ''} ${u.apellido || ''} · ${u.correo || ''} ${u.telefono ? '· ' + u.telefono : ''}</p>
                    <p class="mb-1 small"><i class="bi bi-geo-alt"></i> ${p.ubicacion || '—'}</p>
                    <p class="mb-0">${p.descripcion || ''}</p>
                </div>
                <div class="d-flex align-items-start gap-2">
                    <button class="btn btn-ep btn-sm" onclick="decidir(${p.id_proveedor}, 'aprobado')"><i class="bi bi-check-lg"></i> Aprobar</button>
                    <button class="btn btn-outline-danger btn-sm" onclick="decidir(${p.id_proveedor}, 'rechazado')"><i class="bi bi-x-lg"></i> Rechazar</button>
                </div>
            </div>
        </div>`;
}

async function cargar() {
    try {
        const { pendientes } = await apiFetch('/admin/proveedores-pendientes');
        document.getElementById('lista-pendientes').innerHTML =
            pendientes.length ? pendientes.map(filaPendiente).join('')
            : '<div class="text-center text-muted py-4"><i class="bi bi-check-circle fs-1"></i><p class="mt-2">No hay proveedores pendientes por revisar.</p></div>';
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

async function decidir(id, decision) {
    const motivo = decision === 'rechazado' ? prompt('Motivo del rechazo (opcional):') : undefined;
    try {
        await apiFetch(`/admin/proveedores/${id}`, { method: 'PUT', body: JSON.stringify({ decision, motivo }) });
        cargar();
        cargarReportes();
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

cargarReportes();
cargar();

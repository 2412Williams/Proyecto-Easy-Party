renderHeader('header');

const sesion = getSesion();

if (!sesion || sesion.usuario.tipo !== 'cliente') {
    window.location.href = 'login.html';
}

function filaReserva(r) {
    const servicio = r.Servicio || {};
    const proveedor = servicio.Proveedor || {};
    return `
        <div class="card">
            <strong>${servicio.nombre || 'Servicio'}</strong> — ${proveedor.nombre_negocio || ''}<br>
            Fecha del evento: ${r.fecha_evento} &nbsp; <span class="badge ${r.estado}">${r.estado}</span>
            ${r.estado === 'rechazada' && r.motivo_rechazo ? `<p><em>Motivo: ${r.motivo_rechazo}</em></p>` : ''}
        </div>`;
}

async function cargar() {
    try {
        const data = await apiFetch('/reservas/mias');
        document.getElementById('lista').innerHTML = data.solicitudes.length
            ? data.solicitudes.map(filaReserva).join('')
            : `<p>${data.mensaje || 'Aún no tienes solicitudes.'}</p>`;
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}
cargar();

renderHeader('header');
if (!getSesion()) window.location.href = 'login.html';
let modalResena;

function filaReserva(r) {
    const servicio = r.Servicio || {};
    const proveedor = servicio.Proveedor || {};
    const puedeResenar = r.estado === 'aceptada' && !r.Resena;
    return `
        <div class="card mb-3 p-3">
            <div class="d-flex justify-content-between flex-wrap gap-2">
                <div>
                    <strong>${servicio.nombre || 'Servicio'}</strong> — ${proveedor.nombre_negocio || ''}<br>
                    <span class="text-muted"><i class="bi bi-calendar3"></i> ${r.fecha_evento}</span>
                    ${r.tipo_evento ? ` · ${r.tipo_evento}` : ''}
                </div>
                <div class="text-end">
                    <span class="badge badge-${r.estado} px-3 py-2">${r.estado}</span>
                </div>
            </div>
            ${r.estado === 'rechazada' && r.motivo_rechazo ? `<p class="text-danger small mt-2 mb-0"><i class="bi bi-info-circle"></i> Motivo: ${r.motivo_rechazo}</p>` : ''}
            ${puedeResenar ? `<div class="mt-2"><button class="btn btn-outline-ep btn-sm" onclick="abrirResena(${r.id_reserva})"><i class="bi bi-star"></i> Dejar una reseña</button></div>` : ''}
            ${r.Resena ? `<div class="mt-2">${estrellas(r.Resena.calificacion)} <span class="text-muted small">(ya calificado)</span></div>` : ''}
        </div>`;
}

async function cargar() {
    try {
        const data = await apiFetch('/reservas/mias');
        document.getElementById('lista').innerHTML = data.solicitudes.length
            ? data.solicitudes.map(filaReserva).join('')
            : `<div class="text-center text-muted py-5"><i class="bi bi-calendar-x fs-1"></i><p class="mt-2">${data.mensaje || 'Aún no tienes solicitudes.'}</p><a href="index.html" class="btn btn-ep">Explorar catálogo</a></div>`;
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

function abrirResena(idReserva) {
    document.getElementById('id_reserva_resena').value = idReserva;
    modalResena.show();
}

document.getElementById('form-resena').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('id_reserva_resena').value;
    try {
        const data = await apiFetch(`/reservas/${id}/resena`, {
            method: 'POST',
            body: JSON.stringify({
                calificacion: Number(document.getElementById('calificacion').value),
                comentario: document.getElementById('comentario').value,
            }),
        });
        modalResena.hide();
        mostrarMensaje('mensaje', data.mensaje, 'exito');
        cargar();
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
});

modalResena = new bootstrap.Modal(document.getElementById('modalResena'));
cargar();

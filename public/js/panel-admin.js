// public/js/panel-admin.js
renderHeader('header');

const sesion = getSesion();

if (!sesion || sesion.usuario.tipo !== 'administrador') {
    window.location.href = 'login.html';
}

function filaPendiente(p) {
    const u = p.Usuario || {};

    return `
        <div class="card">
            <strong>${p.nombre_negocio}</strong><br>
            Contacto: ${u.nombre || ''} ${u.apellido || ''} — ${u.correo || ''} — ${u.telefono || ''}<br>
            Ubicación: ${p.ubicacion || '—'}<br>
            <p>${p.descripcion || ''}</p>

            <button class="btn" onclick="decidir(${p.id_proveedor}, 'aprobado')">
                Aprobar
            </button>

            <button class="btn peligro" onclick="decidir(${p.id_proveedor}, 'rechazado')">
                Rechazar
            </button>
        </div>
    `;
}

async function cargar() {
    try {
        const { pendientes } = await apiFetch('/admin/proveedores-pendientes');

        document.getElementById('lista-pendientes').innerHTML =
            pendientes.length
                ? pendientes.map(filaPendiente).join('')
                : '<p>No hay proveedores pendientes por revisar.</p>';

    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

async function decidir(id, decision) {
    const confirmacion = confirm(
        `¿Estás seguro de que deseas ${decision} este proveedor?`
    );

    if (!confirmacion) return;

    try {
        await apiFetch(`/admin/proveedores/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ decision })
        });

        alert(`Proveedor ${decision} correctamente.`);
        cargar();

    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

cargar();


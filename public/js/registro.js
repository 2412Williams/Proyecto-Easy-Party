renderHeader('header');

const selTipo = document.getElementById('tipo');
const camposProveedor = document.getElementById('campos-proveedor');
selTipo.addEventListener('change', () => {
    camposProveedor.style.display = selTipo.value === 'proveedor' ? 'block' : 'none';
    document.getElementById('nombre_negocio').required = selTipo.value === 'proveedor';
});

document.getElementById('form-registro').addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = {
        tipo: selTipo.value,
        nombre: document.getElementById('nombre').value.trim(),
        apellido: document.getElementById('apellido').value.trim(),
        correo: document.getElementById('correo').value.trim(),
        telefono: document.getElementById('telefono').value.trim(),
        contrasena: document.getElementById('contrasena').value,
    };
    if (selTipo.value === 'proveedor') {
        body.nombre_negocio = document.getElementById('nombre_negocio').value.trim();
        body.descripcion = document.getElementById('descripcion').value.trim();
        body.ubicacion = document.getElementById('ubicacion').value.trim();
    }

    try {
        const data = await apiFetch('/auth/registro', { method: 'POST', body: JSON.stringify(body) });
        mostrarMensaje('mensaje', data.mensaje + ' Ya puedes iniciar sesión.', 'exito');
        setTimeout(() => window.location.href = 'login.html', 1800);
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
});

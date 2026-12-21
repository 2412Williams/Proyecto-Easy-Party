renderHeader('header');

const radiosTipo = document.querySelectorAll('input[name="tipo"]');
const camposProveedor = document.getElementById('campos-proveedor');

function tipoSeleccionado() {
    return document.querySelector('input[name="tipo"]:checked').value;
}

radiosTipo.forEach(r => r.addEventListener('change', () => {
    const esProveedor = tipoSeleccionado() === 'proveedor';
    camposProveedor.classList.toggle('d-none', !esProveedor);
    document.getElementById('nombre_negocio').required = esProveedor;
}));

document.getElementById('form-registro').addEventListener('submit', async (e) => {
    e.preventDefault();
    const tipo = tipoSeleccionado();
    const body = {
        tipo,
        nombre: document.getElementById('nombre').value.trim(),
        apellido: document.getElementById('apellido').value.trim(),
        correo: document.getElementById('correo').value.trim(),
        telefono: document.getElementById('telefono').value.trim(),
        contrasena: document.getElementById('contrasena').value,
    };
    if (tipo === 'proveedor') {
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

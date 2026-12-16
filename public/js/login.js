renderHeader('header');

document.getElementById('form-login').addEventListener('submit', async (e) => {
    e.preventDefault();
    const correo = document.getElementById('correo').value.trim();
    const contrasena = document.getElementById('contrasena').value;

    try {
        const data = await apiFetch('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ correo, contrasena }),
        });
        guardarSesion(data.token, data.usuario);

        // CU05: redirige al panel correspondiente al rol
        if (data.usuario.tipo === 'proveedor') window.location.href = 'panel-proveedor.html';
        else if (data.usuario.tipo === 'administrador') window.location.href = 'panel-admin.html';
        else window.location.href = 'index.html';
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
});

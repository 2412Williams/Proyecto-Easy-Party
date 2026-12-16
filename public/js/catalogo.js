renderHeader('header');

async function cargarCategorias() {
    try {
        const { categorias } = await apiFetch('/catalogo/categorias/lista');
        const select = document.getElementById('f-categoria');
        categorias.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.id_categoria;
            opt.textContent = c.nombre;
            select.appendChild(opt);
        });
    } catch (err) { /* si falla, el filtro simplemente queda sin categorías */ }
}

function tarjetaProveedor(p) {
    const servicios = p.Servicios || [];
    const precioDesde = servicios.length ? Math.min(...servicios.map(s => Number(s.precio))) : null;
    const foto = (p.Fotos && p.Fotos[0]) ? p.Fotos[0].url : null;
    return `
        <div class="card">
            ${foto ? `<img src="${foto}" alt="${p.nombre_negocio}" style="width:100%;border-radius:8px;max-height:150px;object-fit:cover;">` : ''}
            <h3>${p.nombre_negocio}</h3>
            <p>${p.ubicacion || ''}</p>
            <p>${servicios.length} servicio(s) disponibles ${precioDesde ? `· desde S/ ${precioDesde}` : ''}</p>
            <p class="rating">★ ${Number(p.promedio_calificacion || 0).toFixed(1)}</p>
            <a class="btn" href="proveedor.html?id=${p.id_proveedor}">Ver perfil</a>
        </div>`;
}

async function buscar() {
    const params = new URLSearchParams();
    const nombre = document.getElementById('f-nombre').value.trim();
    const categoria = document.getElementById('f-categoria').value;
    const ubicacion = document.getElementById('f-ubicacion').value.trim();
    const precioMin = document.getElementById('f-precio-min').value;
    const precioMax = document.getElementById('f-precio-max').value;
    const fecha = document.getElementById('f-fecha').value;

    if (nombre) params.set('nombre', nombre);
    if (categoria) params.set('categoria', categoria);
    if (ubicacion) params.set('ubicacion', ubicacion);
    if (precioMin) params.set('precio_min', precioMin);
    if (precioMax) params.set('precio_max', precioMax);
    if (fecha) params.set('fecha', fecha);

    try {
        const data = await apiFetch(`/catalogo?${params.toString()}`);
        const cont = document.getElementById('resultados');
        if (!data.proveedores.length) {
            mostrarMensaje('mensaje', data.mensaje || 'No se encontraron proveedores con esos criterios.', 'error');
            cont.innerHTML = '';
            return;
        }
        document.getElementById('mensaje').innerHTML = '';
        cont.innerHTML = data.proveedores.map(tarjetaProveedor).join('');
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

document.getElementById('form-filtros').addEventListener('submit', (e) => { e.preventDefault(); buscar(); });

cargarCategorias();
buscar(); // CU01: muestra el catálogo completo al entrar

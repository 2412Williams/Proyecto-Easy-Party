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
    const foto = (p.Fotos && p.Fotos[0]) ? p.Fotos[0].url : imagenRespaldo(p.id_proveedor);
    const categoriasUnicas = [...new Set(servicios.map(s => s.CategoriaServicio && s.CategoriaServicio.nombre).filter(Boolean))];

    return `
    <div class="col-md-4">
        <div class="card card-proveedor">
            <img src="${foto}" class="w-100" style="height:160px;object-fit:cover;" alt="${p.nombre_negocio}" loading="lazy">
            <div class="card-body">
                <div class="mb-2">${categoriasUnicas.map(c => `<span class="categoria-pill ${claseCategoria(c)}">${c}</span>`).join(' ')}</div>
                <h5 class="card-title fw-semibold mb-1">${p.nombre_negocio}</h5>
                <p class="text-muted small mb-1"><i class="bi bi-geo-alt"></i> ${p.ubicacion || 'Ubicación no especificada'}</p>
                <p class="mb-2">${estrellas(p.promedio_calificacion)} <span class="text-muted small">(${Number(p.promedio_calificacion || 0).toFixed(1)})</span></p>
                <p class="mb-3">${servicios.length} servicio(s) ${precioDesde !== null ? `· <span class="precio-desde">desde S/ ${precioDesde}</span>` : ''}</p>
                <a class="btn btn-ep w-100" href="proveedor.html?id=${p.id_proveedor}">Ver perfil <i class="bi bi-arrow-right"></i></a>
            </div>
        </div>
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

    document.getElementById('resultados').innerHTML = Array(3).fill(document.getElementById('tpl-skeleton').innerHTML).join('');

    try {
        const data = await apiFetch(`/catalogo?${params.toString()}`);
        const cont = document.getElementById('resultados');
        if (!data.proveedores.length) {
            mostrarMensaje('mensaje', data.mensaje || 'No se encontraron proveedores con esos criterios.', 'error');
            cont.innerHTML = `<div class="col-12 text-center text-muted py-5"><i class="bi bi-emoji-frown fs-1"></i><p class="mt-2">Intenta con otros filtros.</p></div>`;
            return;
        }
        document.getElementById('mensaje').innerHTML = '';
        document.getElementById('titulo-resultados').textContent = `${data.proveedores.length} proveedor(es) encontrados`;
        cont.innerHTML = data.proveedores.map(tarjetaProveedor).join('');
    } catch (err) {
        mostrarMensaje('mensaje', err.message, 'error');
    }
}

document.getElementById('form-filtros').addEventListener('submit', (e) => { e.preventDefault(); buscar(); });

cargarCategorias();
buscar();

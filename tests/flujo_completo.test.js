const request = require('supertest');
const app = require('../src/app');
const { sequelize, sincronizarBaseDeDatos, Usuario } = require('../src/models');

let tokenCliente, tokenProveedor, tokenAdmin;
let idServicio, idProveedor, idReserva;

beforeAll(async () => {
    await sincronizarBaseDeDatos();
    const bcrypt = require('bcrypt');
    await Usuario.create({
        nombre: 'Admin', apellido: 'Easy Party', correo: 'admin@easyparty.com',
        contrasena: await bcrypt.hash('admin123', 10), tipo: 'administrador',
    });
});

afterAll(async () => { await sequelize.close(); });

test('RF02/CU04 - Registrar un proveedor (queda pendiente)', async () => {
    const res = await request(app).post('/api/auth/registro').send({
        nombre: 'Salón', apellido: 'Luna', correo: 'salonluna@example.com',
        telefono: '987654321', contrasena: 'clave123', tipo: 'proveedor',
        nombre_negocio: 'Salón Luna Eventos', descripcion: 'Salón para 200 personas', ubicacion: 'Abancay',
    });
    expect(res.statusCode).toBe(201);
});

test('RF01/CU04 - Registrar un cliente', async () => {
    const res = await request(app).post('/api/auth/registro').send({
        nombre: 'Ana', apellido: 'Torres', correo: 'ana@example.com',
        telefono: '911222333', contrasena: 'clave123', tipo: 'cliente',
    });
    expect(res.statusCode).toBe(201);
});

test('RN01 - No debe permitir registrar el mismo correo dos veces', async () => {
    const res = await request(app).post('/api/auth/registro').send({
        nombre: 'Otra', apellido: 'Persona', correo: 'ana@example.com',
        contrasena: 'clave123', tipo: 'cliente',
    });
    expect(res.statusCode).toBe(409);
});

test('RF03/CU05 - Login de cliente, proveedor y administrador', async () => {
    const rc = await request(app).post('/api/auth/login').send({ correo: 'ana@example.com', contrasena: 'clave123' });
    expect(rc.statusCode).toBe(200);
    tokenCliente = rc.body.token;

    const rp = await request(app).post('/api/auth/login').send({ correo: 'salonluna@example.com', contrasena: 'clave123' });
    expect(rp.statusCode).toBe(200);
    tokenProveedor = rp.body.token;

    const ra = await request(app).post('/api/auth/login').send({ correo: 'admin@easyparty.com', contrasena: 'admin123' });
    expect(ra.statusCode).toBe(200);
    tokenAdmin = ra.body.token;
});

test('CU01 - El catálogo aún no muestra al proveedor (no aprobado)', async () => {
    const res = await request(app).get('/api/catalogo');
    expect(res.body.proveedores.length).toBe(0);
});

test('RF15/CU13 - Administrador aprueba al proveedor', async () => {
    const lista = await request(app)
        .get('/api/admin/proveedores-pendientes')
        .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(lista.body.pendientes.length).toBe(1);
    idProveedor = lista.body.pendientes[0].id_proveedor;

    const res = await request(app)
        .put(`/api/admin/proveedores/${idProveedor}`)
        .set('Authorization', `Bearer ${tokenAdmin}`)
        .send({ decision: 'aprobado' });
    expect(res.statusCode).toBe(200);
    expect(res.body.proveedor.estado_aprobacion).toBe('aprobado');
});

test('RF08/CU06 - Proveedor crea un servicio', async () => {
    const res = await request(app)
        .post('/api/proveedor/servicios')
        .set('Authorization', `Bearer ${tokenProveedor}`)
        .send({ id_categoria: 1, nombre: 'Alquiler de salón', descripcion: 'Incluye sillas y mesas', precio: 1200 });
    expect(res.statusCode).toBe(201);
    idServicio = res.body.servicio.id_servicio;
});

test('CU01 - Ahora sí aparece en el catálogo (proveedor aprobado + servicio activo)', async () => {
    const res = await request(app).get('/api/catalogo');
    expect(res.body.proveedores.length).toBe(1);
});

test('RF10/CU08/CU16 - Cliente solicita una reserva verificando disponibilidad', async () => {
    const res = await request(app)
        .post('/api/reservas')
        .set('Authorization', `Bearer ${tokenCliente}`)
        .send({ id_servicio: idServicio, fecha_evento: '2026-12-24', tipo_evento: 'Cumpleaños', invitados: 50, lugar: 'Abancay' });
    expect(res.statusCode).toBe(201);
    expect(res.body.reserva.estado).toBe('pendiente');
    idReserva = res.body.reserva.id_reserva;
});

test('RF11/CU09 - Proveedor acepta la solicitud y bloquea la fecha', async () => {
    const res = await request(app)
        .put(`/api/proveedor/solicitudes/${idReserva}`)
        .set('Authorization', `Bearer ${tokenProveedor}`)
        .send({ decision: 'aceptada' });
    expect(res.statusCode).toBe(200);
    expect(res.body.reserva.estado).toBe('aceptada');
});

test('RN06 - Un segundo cliente ya no puede reservar esa misma fecha', async () => {
    await request(app).post('/api/auth/registro').send({
        nombre: 'Luis', apellido: 'Paredes', correo: 'luis@example.com', contrasena: 'clave123', tipo: 'cliente',
    });
    const login = await request(app).post('/api/auth/login').send({ correo: 'luis@example.com', contrasena: 'clave123' });

    const res = await request(app)
        .post('/api/reservas')
        .set('Authorization', `Bearer ${login.body.token}`)
        .send({ id_servicio: idServicio, fecha_evento: '2026-12-24' });
    expect(res.statusCode).toBe(409);
});

test('RF12/CU10 - El cliente consulta el estado de su solicitud', async () => {
    const res = await request(app)
        .get('/api/reservas/mias')
        .set('Authorization', `Bearer ${tokenCliente}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.solicitudes[0].estado).toBe('aceptada');
});

test('RF14/CU11 - El cliente deja una reseña de una reserva aceptada', async () => {
    const res = await request(app)
        .post(`/api/reservas/${idReserva}/resena`)
        .set('Authorization', `Bearer ${tokenCliente}`)
        .send({ calificacion: 5, comentario: 'Excelente atención, muy puntuales.' });
    expect(res.statusCode).toBe(201);
});

test('RF14 - El promedio de calificación del proveedor se actualiza', async () => {
    const res = await request(app).get(`/api/catalogo/${idProveedor}`);
    expect(Number(res.body.proveedor.promedio_calificacion)).toBe(5);
});

test('RN09 - No se puede reseñar la misma reserva dos veces', async () => {
    const res = await request(app)
        .post(`/api/reservas/${idReserva}/resena`)
        .set('Authorization', `Bearer ${tokenCliente}`)
        .send({ calificacion: 4 });
    expect(res.statusCode).toBe(409);
});

test('RF08 - El proveedor sube una foto real de su negocio', async () => {
    const buffer = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
        'base64'
    ); // PNG mínimo de 1x1 píxel, válido
    const res = await request(app)
        .post('/api/proveedor/fotos')
        .set('Authorization', `Bearer ${tokenProveedor}`)
        .attach('foto', buffer, 'test.png');
    expect(res.statusCode).toBe(201);
    expect(res.body.foto.url).toMatch(/^\/uploads\/proveedores\//);
});

test('RF08 - La foto subida aparece en el perfil público', async () => {
    const res = await request(app).get(`/api/catalogo/${idProveedor}`);
    expect(res.body.proveedor.Fotos.length).toBe(1);
});

test('RF08 - El proveedor guarda un video de YouTube (se normaliza a embed)', async () => {
    const res = await request(app)
        .put('/api/proveedor/perfil')
        .set('Authorization', `Bearer ${tokenProveedor}`)
        .send({ video_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' });
    expect(res.statusCode).toBe(200);
    expect(res.body.proveedor.video_url).toBe('https://www.youtube.com/embed/dQw4w9WgXcQ');
});

test('RF18/CU15 - El administrador consulta el reporte general', async () => {
    const res = await request(app)
        .get('/api/admin/reportes')
        .set('Authorization', `Bearer ${tokenAdmin}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.totalProveedoresAprobados).toBe(1);
    expect(res.body.totalResenas).toBe(1);
});

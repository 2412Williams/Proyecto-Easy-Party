require('dotenv').config();

process.env.JWT_SECRET = process.env.JWT_SECRET || 'EasyParty_Clave_Prueba_2026_Segura_9284';

const request = require('supertest');
const app = require('../src/app');
const { sequelize, sincronizarBaseDeDatos, Usuario } = require('../src/models');

let tokenCliente, tokenProveedor, tokenAdmin;
let idServicio, idProveedor, idReserva;

beforeAll(async () => {
    await sincronizarBaseDeDatos();
    // Creamos un administrador directamente (en la vida real, se define manualmente en producción)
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

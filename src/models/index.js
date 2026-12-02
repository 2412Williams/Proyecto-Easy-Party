// src/models/index.js
// Aquí se "conectan" todas las entidades entre sí (relaciones) y se expone
// la función sync() que crea/actualiza las tablas automáticamente en MySQL
// a partir de estos modelos. No se necesita escribir SQL a mano.

const sequelize = require('../config/database');

const Usuario = require('./Usuario');
const Proveedor = require('./Proveedor');
const CategoriaServicio = require('./CategoriaServicio');
const Servicio = require('./Servicio');
const Foto = require('./Foto');
const Disponibilidad = require('./Disponibilidad');
const Reserva = require('./Reserva');
const Paquete = require('./Paquete');
const Resena = require('./Resena');

// ---------- Relaciones ----------

// Un Usuario puede tener un Proveedor asociado (si su tipo es "proveedor")
Usuario.hasOne(Proveedor, { foreignKey: 'id_usuario', onDelete: 'CASCADE' });
Proveedor.belongsTo(Usuario, { foreignKey: 'id_usuario' });

// Un Proveedor ofrece muchos Servicios
Proveedor.hasMany(Servicio, { foreignKey: 'id_proveedor', onDelete: 'CASCADE' });
Servicio.belongsTo(Proveedor, { foreignKey: 'id_proveedor' });

// Un Servicio pertenece a una CategoriaServicio
CategoriaServicio.hasMany(Servicio, { foreignKey: 'id_categoria' });
Servicio.belongsTo(CategoriaServicio, { foreignKey: 'id_categoria' });

// Un Proveedor tiene muchas Fotos
Proveedor.hasMany(Foto, { foreignKey: 'id_proveedor', onDelete: 'CASCADE' });
Foto.belongsTo(Proveedor, { foreignKey: 'id_proveedor' });

// Un Proveedor tiene muchas fechas de Disponibilidad
Proveedor.hasMany(Disponibilidad, { foreignKey: 'id_proveedor', onDelete: 'CASCADE' });
Disponibilidad.belongsTo(Proveedor, { foreignKey: 'id_proveedor' });

// Un Usuario (cliente) hace muchas Reservas
Usuario.hasMany(Reserva, { foreignKey: 'id_cliente' });
Reserva.belongsTo(Usuario, { as: 'cliente', foreignKey: 'id_cliente' });

// Un Servicio puede tener muchas Reservas
Servicio.hasMany(Reserva, { foreignKey: 'id_servicio' });
Reserva.belongsTo(Servicio, { foreignKey: 'id_servicio' });

// Un Usuario (cliente) arma muchos Paquetes
Usuario.hasMany(Paquete, { foreignKey: 'id_cliente' });
Paquete.belongsTo(Usuario, { as: 'cliente', foreignKey: 'id_cliente' });

// Un Paquete agrupa varias Reservas (N:M) a través de "paquete_reserva"
Paquete.belongsToMany(Reserva, { through: 'paquete_reserva', foreignKey: 'id_paquete' });
Reserva.belongsToMany(Paquete, { through: 'paquete_reserva', foreignKey: 'id_reserva' });

// Una Reserva puede tener una Reseña
Reserva.hasOne(Resena, { foreignKey: 'id_reserva', onDelete: 'CASCADE' });
Resena.belongsTo(Reserva, { foreignKey: 'id_reserva' });

// ---------- Sincronización automática ----------
// alter: true -> crea las tablas si no existen, y ajusta columnas si el
// modelo cambia, sin borrar datos existentes. Ideal para desarrollo.
async function sincronizarBaseDeDatos() {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
}

module.exports = {
    sequelize,
    sincronizarBaseDeDatos,
    Usuario,
    Proveedor,
    CategoriaServicio,
    Servicio,
    Foto,
    Disponibilidad,
    Reserva,
    Paquete,
    Resena,
};

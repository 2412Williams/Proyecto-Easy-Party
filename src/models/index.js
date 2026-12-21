// src/models/index.js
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

Usuario.hasOne(Proveedor, { foreignKey: 'id_usuario', onDelete: 'CASCADE' });
Proveedor.belongsTo(Usuario, { foreignKey: 'id_usuario' });

Proveedor.hasMany(Servicio, { foreignKey: 'id_proveedor', onDelete: 'CASCADE' });
Servicio.belongsTo(Proveedor, { foreignKey: 'id_proveedor' });

CategoriaServicio.hasMany(Servicio, { foreignKey: 'id_categoria' });
Servicio.belongsTo(CategoriaServicio, { foreignKey: 'id_categoria' });

Proveedor.hasMany(Foto, { foreignKey: 'id_proveedor', onDelete: 'CASCADE' });
Foto.belongsTo(Proveedor, { foreignKey: 'id_proveedor' });

Proveedor.hasMany(Disponibilidad, { foreignKey: 'id_proveedor', onDelete: 'CASCADE' });
Disponibilidad.belongsTo(Proveedor, { foreignKey: 'id_proveedor' });

Usuario.hasMany(Reserva, { foreignKey: 'id_cliente' });
Reserva.belongsTo(Usuario, { as: 'cliente', foreignKey: 'id_cliente' });

Servicio.hasMany(Reserva, { foreignKey: 'id_servicio' });
Reserva.belongsTo(Servicio, { foreignKey: 'id_servicio' });

Usuario.hasMany(Paquete, { foreignKey: 'id_cliente' });
Paquete.belongsTo(Usuario, { as: 'cliente', foreignKey: 'id_cliente' });

Paquete.belongsToMany(Reserva, { through: 'paquete_reserva', foreignKey: 'id_paquete' });
Reserva.belongsToMany(Paquete, { through: 'paquete_reserva', foreignKey: 'id_reserva' });

Reserva.hasOne(Resena, { foreignKey: 'id_reserva', onDelete: 'CASCADE' });
Resena.belongsTo(Reserva, { foreignKey: 'id_reserva' });

async function sincronizarBaseDeDatos() {
    await sequelize.authenticate();
    // IMPORTANTE: no se usa { alter: true } aquí. En SQLite (y en ciertos casos
    // en MySQL) "alter" reconstruye tablas que ya tienen datos y claves foráneas,
    // lo que puede provocar errores de restricción al reiniciar el servidor con
    // datos existentes. sync() simple solo crea las tablas que faltan y no
    // toca las que ya existen, por lo que es seguro ejecutarlo en cada arranque.
    await sequelize.sync();

    const total = await CategoriaServicio.count();
    if (total === 0) {
        await CategoriaServicio.bulkCreate([
            { nombre: 'Salón de eventos' }, { nombre: 'DJ' },
            { nombre: 'Equipo de sonido e iluminación' }, { nombre: 'Catering' },
            { nombre: 'Decoración' }, { nombre: 'Fotografía y video' }, { nombre: 'Animación' },
        ]);
    }
}

module.exports = {
    sequelize, sincronizarBaseDeDatos,
    Usuario, Proveedor, CategoriaServicio, Servicio, Foto, Disponibilidad, Reserva, Paquete, Resena,
};

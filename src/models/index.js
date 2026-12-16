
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

// ---------- Relaciones ----------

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

Paquete.belongsToMany(Reserva, {
    through: 'paquete_reserva',
    foreignKey: 'id_paquete'
});

Reserva.belongsToMany(Paquete, {
    through: 'paquete_reserva',
    foreignKey: 'id_reserva'
});

Reserva.hasOne(Resena, { foreignKey: 'id_reserva', onDelete: 'CASCADE' });
Resena.belongsTo(Reserva, { foreignKey: 'id_reserva' });

// ---------- Sincronización automática ----------

async function sincronizarBaseDeDatos() {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });

    // Siembra inicial de categorías si la tabla está vacía
    const total = await CategoriaServicio.count();

    if (total === 0) {
        await CategoriaServicio.bulkCreate([
            { nombre: 'Salón de eventos' },
            { nombre: 'DJ' },
            { nombre: 'Equipo de sonido e iluminación' },
            { nombre: 'Catering' },
            { nombre: 'Decoración' },
            { nombre: 'Fotografía y video' },
            { nombre: 'Animación' }
        ]);

        console.log('Categorías iniciales registradas correctamente.');
    }
}

// ---------- Exportaciones ----------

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



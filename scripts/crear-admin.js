// scripts/crear-admin.js
// Crea (o actualiza la contraseña de) la cuenta de administrador de Easy Party.
// Uso: node scripts/crear-admin.js correo@ejemplo.com miContrasenaSegura "Nombre" "Apellido"

require('dotenv').config();
const bcrypt = require('bcrypt');
const { sincronizarBaseDeDatos, Usuario } = require('../src/models');

async function main() {
    const [, , correo, contrasena, nombre = 'Admin', apellido = 'Easy Party'] = process.argv;

    if (!correo || !contrasena) {
        console.log('Uso: node scripts/crear-admin.js correo@ejemplo.com miContrasenaSegura ["Nombre"] ["Apellido"]');
        process.exit(1);
    }
    if (contrasena.length < 6) {
        console.log('La contraseña debe tener al menos 6 caracteres.');
        process.exit(1);
    }

    await sincronizarBaseDeDatos();

    const hash = await bcrypt.hash(contrasena, 10);
    const existente = await Usuario.findOne({ where: { correo } });

    if (existente) {
        await existente.update({ contrasena: hash, tipo: 'administrador', estado: 'activo' });
        console.log(`Cuenta existente "${correo}" actualizada a administrador.`);
    } else {
        await Usuario.create({ nombre, apellido, correo, contrasena: hash, tipo: 'administrador' });
        console.log(`Administrador "${correo}" creado correctamente.`);
    }

    process.exit(0);
}

main().catch((err) => {
    console.error('Error al crear el administrador:', err);
    process.exit(1);
});

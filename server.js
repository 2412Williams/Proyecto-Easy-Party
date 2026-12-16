
require('dotenv').config();

const app = require('./src/app');
const { sincronizarBaseDeDatos } = require('./src/models');

const PORT = process.env.PORT || 3000;

async function iniciar() {
    try {
        await sincronizarBaseDeDatos();

        console.log('Base de datos sincronizada correctamente.');

        app.listen(PORT, () => {
            console.log(`Easy Party corriendo en http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error('Error al iniciar el servidor:', error);
        process.exit(1);
    }
}

iniciar();


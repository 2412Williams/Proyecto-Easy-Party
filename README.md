# Easy Party

Plataforma web para la organización integral de fiestas y eventos. Proyecto académico — Ingeniería de Software I, EP Ingeniería Informática y Sistemas, UNAMBA.

## Cobertura de requisitos (versión actual)

Esta versión implementa los **12 requisitos funcionales "Must have"** más **RF14 (reseñas)** y **RF18 (reportes)** del Entregable 02:

| RF | Funcionalidad | Dónde |
|----|---------------|-------|
| RF01, RF02 | Registro de clientes y proveedores | `registro.html` → `POST /api/auth/registro` |
| RF03 | Inicio y cierre de sesión | `login.html` → `POST /api/auth/login` |
| RF04, RF05, RF06 | Consultar, buscar y filtrar el catálogo | `index.html` → `GET /api/catalogo` |
| RF07 | Ver perfil del proveedor | `proveedor.html` → `GET /api/catalogo/:id` |
| RF08 | Gestionar perfil y servicios | `panel-proveedor.html` → `/api/proveedor/*` |
| RF09 | Gestionar disponibilidad | `panel-proveedor.html` → `POST /api/proveedor/disponibilidad` |
| RF10 | Solicitar reserva (con verificación de disponibilidad, CU16) | `proveedor.html` → `POST /api/reservas` |
| RF11 | Atender solicitudes | `panel-proveedor.html` → `PUT /api/proveedor/solicitudes/:id` |
| RF12 | Consultar estado de solicitudes | `mis-reservas.html` → `GET /api/reservas/mias` |
| RF14 | Calificar y reseñar | `mis-reservas.html` → `POST /api/reservas/:id/resena` |
| RF15 | Aprobar proveedores | `panel-admin.html` → `/api/admin/*` |
| RF16 | Moderar reseñas (eliminar) | `DELETE /api/admin/resenas/:id` |
| RF18 | Reporte general | `panel-admin.html` → `GET /api/admin/reportes` |

**Pendiente para una siguiente iteración:** RF13 (armar paquete de fiesta combinando varios proveedores) y RF17 (notificaciones por correo electrónico).

## Fotos y video del proveedor

- Desde el panel del proveedor (pestaña "Fotos y video") se pueden **subir fotos reales** (JPG, PNG, WEBP o GIF, máx. 5 MB) que quedan guardadas en `public/uploads/proveedores/` y se muestran en un carrusel en el perfil público.
- También se puede pegar un **link de YouTube**, que se convierte automáticamente a formato embebible y se muestra como video en el perfil.
- Si el proveedor aún no subió fotos, el catálogo y el perfil muestran una imagen de respaldo colorida (generada automáticamente, consistente por proveedor) para que la página nunca se vea vacía.
- Requiere la dependencia `multer` (ya incluida en `package.json`).

## Crear el primer administrador

No existe una pantalla pública de registro para administradores (por seguridad). Para crear uno, ejecuta una sola vez:

```bash
node scripts/crear-admin.js tu_correo@ejemplo.com tuContraseñaSegura "Tu Nombre" "Tu Apellido"
```

Si el correo ya existe como cliente o proveedor, el script lo convierte en administrador y actualiza su contraseña.

## Diseño

Frontend construido con **Bootstrap 5** + **Bootstrap Icons** + tipografía **Poppins** (Google Fonts), con un tema morado personalizado (`public/css/styles.css`). Incluye: navbar con menú de usuario, hero de bienvenida, tarjetas de proveedor con calificación, modales para reservar y reseñar, pestañas en el panel del proveedor, y tarjetas de estadísticas en el panel de administración.

## Instalación

```bash
npm install
cp .env.example .env     # y completa tus credenciales de MySQL
mysql -u root -p -e "CREATE DATABASE easyparty;"   # crea la BD vacía una sola vez
npm start                 # crea las tablas solo y levanta el servidor
```

Abre `http://localhost:3000` en el navegador.

## Crear un administrador

No hay pantalla de registro para administradores (por seguridad). Créalo manualmente una vez, con el campo `tipo = 'administrador'` y la contraseña cifrada con bcrypt (puedes usar un script de Node parecido a `tests/flujo_completo.test.js`).

## Nota sobre reinicios del servidor

`sincronizarBaseDeDatos()` usa `sequelize.sync()` (sin `alter: true`) a propósito: crea las tablas que falten sin tocar las que ya existen. Si en el futuro cambias la estructura de un modelo (agregar una columna, por ejemplo), lo más seguro es aplicar el cambio manualmente con una sentencia `ALTER TABLE` en MySQL, en vez de activar `alter: true`, que puede fallar o perder datos en tablas con llaves foráneas.

## Pruebas

```bash
npm test
```

Corre pruebas de integración (`tests/flujo_completo.test.js`) que validan el flujo completo: registro, login, aprobación de proveedor, creación de servicio, solicitud de reserva, aceptación, reseña, reportes, y las reglas de negocio RN01 (correo único) y RN06 (una fecha no se puede reservar dos veces).

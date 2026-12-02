# ABCVeterinaria

Sistema web para la operación de una clínica veterinaria, con base de datos física en **MySQL**, autenticación por **JWT** y control de acceso por roles (**Administrador**, **Empleado** y **Cliente**).

> Requisitos académicos: [`INSTRUCCIONES.md`](./INSTRUCCIONES.md) · Plan de desarrollo: [`PLAN.md`](./PLAN.md)

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 18 + Vite + React Router |
| Backend | Node.js 24 + Express |
| Base de datos | MySQL 8 + Prisma ORM |
| Auth | JWT + bcrypt |
| Deploy | Nginx + PM2 + Let's Encrypt (opcional) |

## Estructura

```text
/
├── backend/
│   ├── prisma/            # schema, migraciones y seed
│   ├── scripts/smoke.mjs  # prueba de humo por rol
│   └── src/               # app, rutas, controladores, servicios, middlewares
├── frontend/
│   └── src/               # api, context, layouts, páginas por rol
├── database/abcveterinaria.sql  # export de la BD (entrega académica)
├── deploy/                # nginx.conf y ecosystem.config.cjs (PM2)
├── INSTRUCCIONES.md
├── PLAN.md
└── README.md
```

## Requisitos

- Node.js 24 (ver `.nvmrc`)
- MySQL 8
- npm

## Instalación local

### 1. Base de datos

```bash
sudo apt update && sudo apt install -y mysql-server
sudo mysql -e "CREATE DATABASE IF NOT EXISTS abcveterinaria CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'abc_user'@'localhost' IDENTIFIED BY 'abc_password';
GRANT ALL PRIVILEGES ON abcveterinaria.* TO 'abc_user'@'localhost';
FLUSH PRIVILEGES;"
```

### 2. Backend

```bash
cd backend
cp .env.example .env          # ajusta credenciales y JWT_SECRET
npm install
npx prisma generate
npx prisma migrate deploy     # aplica la migración inicial
npm run seed                  # cuentas y datos demo
npm run dev                   # http://localhost:4000
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev                   # http://localhost:5173 (proxy /api -> :4000)
```

## Cuentas demo

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | `admin@abcveterinaria.com` | `admin123` |
| Empleado | `empleado@abcveterinaria.com` | `empleado123` |
| Cliente | `cliente@abcveterinaria.com` | `cliente123` |

## Funcionalidad por rol

### Administrador
- CRUD de empleados (alta de usuario + datos laborales, baja lógica).
- CRUD de productos y servicios.
- Estadísticas de ventas, IVA, productos/servicios más vendidos, formas de pago y servicios ofrecidos, con filtro por fechas.

### Empleado
- Actualización de datos personales y contraseña.
- Consulta del catálogo de productos y servicios.
- Registro de propietario + mascota (abre expediente automáticamente).
- Gestión de expedientes y órdenes de servicio.
- Cierre de orden: el expediente pasa a **ATENDIDO** en una transacción.
- Facturación con cálculo de IVA, forma de pago y descuento transaccional de stock.
- Gestión de citas: confirmar, atender, cancelar o proponer 3 fechas alternativas.

### Cliente (PLUS)
- Registro e inicio de sesión.
- Consulta de productos en venta.
- Solicitud y cancelación de citas de servicio.
- Elección de una de las 3 fechas propuestas por el personal.

## Reglas de negocio

- IVA configurable por `IVA_RATE` (por defecto `0.16`); el backend es la fuente de verdad.
- `subtotal = Σ(cantidad × precio)`, `iva = subtotal × IVA_RATE`, `total = subtotal + iva`.
- Al facturar productos se valida y descuenta el stock en la misma transacción.
- Al cerrar una orden de servicio se marca la orden como **CERRADA** y el expediente como **ATENDIDO**.

### Citas
- Solo **lunes a viernes**, en franjas de **10:00–15:00** y **16:00–20:00**, en horarios de cada hora (10–14 y 16–19).
- Un horario está ocupado si existe otra cita **CONFIRMADA** a la misma fecha y hora (se permiten varias citas el mismo día).
- Flujo: `PENDIENTE` → el empleado **confirma**, **cancela** o **propone 3 fechas** (`PROPUESTA`); el cliente **elige** una opción (`CONFIRMADA`) o cancela; el empleado puede marcarla `ATENDIDA`.
- Las 3 opciones propuestas deben ser válidas, distintas y no estar ocupadas.

## Endpoints principales

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/api/health` | público | Estado del servicio |
| POST | `/api/auth/login` | público | Inicio de sesión |
| POST | `/api/auth/register` | público | Registro de cliente (PLUS) |
| GET | `/api/auth/me` | autenticado | Datos de sesión |
| PATCH | `/api/auth/me` | autenticado | Actualizar perfil |
| PATCH | `/api/auth/me/password` | autenticado | Cambiar contraseña |
| GET/POST/PUT/DELETE | `/api/admin/employees` | admin | CRUD empleados |
| GET/POST/PUT/DELETE | `/api/admin/products` | admin | CRUD productos |
| GET/POST/PUT/DELETE | `/api/admin/services` | admin | CRUD servicios |
| GET | `/api/admin/stats` | admin | Estadísticas |
| GET | `/api/catalog/products`, `/api/catalog/services` | autenticado | Catálogo |
| GET/POST | `/api/employee/clients` | empleado | Propietarios y mascotas |
| GET/POST | `/api/employee/expedientes` | empleado | Expedientes |
| POST | `/api/employee/expedientes/:id/orders` | empleado | Crear orden |
| PATCH | `/api/employee/orders/:id/close` | empleado | Cerrar orden |
| POST/GET | `/api/invoices` | empleado | Facturación |
| GET | `/api/invoices/:id` | empleado | Detalle de factura |
| GET | `/api/employee/appointments` | empleado | Listar citas |
| GET | `/api/employee/appointments/availability?date=` | empleado | Horarios libres del día |
| POST | `/api/employee/appointments/:id/options` | empleado | Proponer 3 fechas |
| PATCH | `/api/employee/appointments/:id/status` | empleado | Confirmar/atender/cancelar |
| POST/GET | `/api/appointments` | cliente | Solicitar/listar citas |
| PATCH | `/api/appointments/:id/choose` | cliente | Elegir una fecha propuesta |
| PATCH | `/api/appointments/:id/cancel` | cliente | Cancelar cita |

## Pruebas

Con la API en ejecución:

```bash
cd backend
npm run smoke
```

Verifica `/api/health`, login de los tres roles, estadísticas de admin, catálogo de empleado y citas de cliente.

## Export de la base de datos

El archivo [`database/abcveterinaria.sql`](./database/abcveterinaria.sql) contiene la estructura y datos actuales. Para regenerarlo:

```bash
mysqldump -u abc_user -p --no-tablespaces --single-transaction --routines --triggers abcveterinaria > database/abcveterinaria.sql
```

## Deploy (demo)

1. Copiar el proyecto al servidor (Node 24 + MySQL).
2. Configurar `backend/.env` de producción (`NODE_ENV=production`, `JWT_SECRET` seguro, `DATABASE_URL`, `CORS_ORIGIN`).
3. `cd backend && npm ci && npx prisma migrate deploy && npm run seed`.
4. `cd frontend && npm ci && npm run build`.
5. Iniciar API con PM2: `pm2 start deploy/ecosystem.config.cjs && pm2 save`.
6. Publicar `frontend/dist` con Nginx usando [`deploy/nginx.conf`](./deploy/nginx.conf) (ajusta `server_name` y rutas).
7. HTTPS: `sudo certbot --nginx -d tu-dominio.com`.
8. Verificar `/api/health` y ejecutar `npm run smoke` contra producción.

## Variables de entorno

Backend (`backend/.env`): `NODE_ENV`, `PORT`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `BCRYPT_ROUNDS`, `CORS_ORIGIN`, `IVA_RATE`.

Frontend (`frontend/.env`): `VITE_API_URL` (por defecto `/api`).

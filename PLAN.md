# Plan de Desarrollo — ABCVeterinaria

> Fuente de requisitos: [`INSTRUCCIONES.md`](./INSTRUCCIONES.md) (Fundamentos de Bases de Datos, Fase de Desarrollo).  
> Fecha límite: **11 de diciembre** (demo con sistema funcionando).  
> Estrategia de demo: desplegar en servidor web con dominio y compartir link al profesor.

## 1. Objetivo

Desarrollar una aplicación web para la operación de una clínica veterinaria, respaldada por una base de datos física en **MySQL**, con control de acceso por roles y los flujos administrativos/operativos definidos por el profesor.

## 2. Alcance

### 2.1 Requerido (obligatorio)
- [ ] BD física en MySQL basada en el diseño conceptual. *(INSTRUCCIONES.md:5)*
- [ ] Roles con autenticación por clave/contraseña: **Administrador** y **Empleado**. *(INSTRUCCIONES.md:7)*
- [ ] **Admin**: CRUD empleados. *(INSTRUCCIONES.md:13)*
- [ ] **Admin**: CRUD artículos/productos en venta. *(INSTRUCCIONES.md:15)*
- [ ] **Admin**: CRUD servicios ofrecidos. *(INSTRUCCIONES.md:17)*
- [ ] **Admin**: consulta de estadísticas sobre ventas y servicios ofrecidos. *(INSTRUCCIONES.md:19)*
- [ ] **Empleado**: actualizar datos personales (contraseña, dirección, teléfono, correo). *(INSTRUCCIONES.md:23)*
- [ ] **Empleado**: consultar catálogo completo de productos y servicios. *(INSTRUCCIONES.md:25)*
- [ ] **Empleado**: registrar mascota y propietario por primera vez. *(INSTRUCCIONES.md:27)*
- [ ] **Empleado**: generar orden de servicio en expediente cuando se requiera. *(INSTRUCCIONES.md:28)*
- [ ] **Empleado**: generar factura de venta de productos o servicios prestados. *(INSTRUCCIONES.md:29)*
- [ ] **Empleado**: calcular importe total a pagar, incluyendo IVA, y registrar forma de pago. *(INSTRUCCIONES.md:30)*
- [ ] **Empleado**: cambiar estatus del expediente a atendido al cerrar la orden de servicio. *(INSTRUCCIONES.md:31)*

### 2.2 PLUS (incluido)
- [ ] **Cliente**: acceso al sistema para solicitar cita de servicio. *(INSTRUCCIONES.md:33)*
- [ ] **Cliente**: consultar productos en venta. *(INSTRUCCIONES.md:33)*

## 3. Stack técnico propuesto

| Capa | Tecnología | Motivo |
|---|---|---|
| Frontend | React + Vite | SPA rápida, componentes por rol/módulo |
| Backend | Node.js + Express | API REST, RBAC, lógica de negocio |
| BD | MySQL 8 | Requisito del profesor |
| ORM/Migraciones | Prisma | Esquema declarativo, migraciones, seed |
| Auth | JWT + bcrypt | Sesión stateless, contraseñas seguras |
| Deploy | VPS + Nginx + PM2 + Let's Encrypt | Demo por dominio/link |

## 4. Arquitectura

```text
[React SPA] --HTTPS/JSON--> [Nginx] --> [Express API / PM2] --> [MySQL]
                                  \
                                   --> archivos estáticos frontend
```

### Estructura de repositorio (propuesta)
```text
/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── migrations/
│   │   └── seed.js
│   ├── src/
│   │   ├── app.js
│   │   ├── routes/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── middlewares/      # auth, rbac, validation, errors
│   │   ├── validators/
│   │   └── utils/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/          # auth/session
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   └── App.jsx
│   ├── .env.example
│   └── package.json
├── INSTRUCCIONES.md
├── PLAN.md
└── README.md
```

## 5. Modelo de datos (propuesta MySQL)

> Se ajustará si ya existe un diseño conceptual/ER formal. Se recomienda exportar también `.sql` para entrega académica.

### Tablas principales

| Tabla | Campos clave | Notas |
|---|---|---|
| `users` | `id`, `role(admin/employee/client)`, `name`, `email UNIQUE`, `password_hash`, `phone`, `address`, `active`, `created_at` | Base de autenticación |
| `employees` | `user_id PK/FK`, `position`, `hire_date` | Datos laborales del empleado |
| `clients` | `user_id PK/FK`, `notes` | Propietario/cliente; habilita PLUS |
| `pets` | `id`, `client_id FK`, `name`, `species`, `breed`, `sex`, `birth_date`, `notes` | Mascota vinculada a propietario |
| `expedientes` | `id`, `pet_id FK`, `opened_at`, `status(abierto/atendido/cerrado)`, `notes` | Expediente clínico por mascota |
| `service_orders` | `id`, `expediente_id FK`, `employee_id FK`, `service_id FK?`, `description`, `status(abierta/cerrada)`, `created_at`, `closed_at` | Orden de servicio |
| `products` | `id`, `sku`, `name`, `description`, `price`, `stock`, `active` | Artículos en venta |
| `services` | `id`, `name`, `description`, `price`, `active` | Servicios ofrecidos |
| `appointments` | `id`, `client_id FK`, `pet_id FK?`, `service_id FK?`, `preferred_at`, `status(pendiente/confirmada/cancelada/atendida)`, `notes` | PLUS: solicitud de cita |
| `invoices` | `id`, `expediente_id FK?`, `client_id FK`, `employee_id FK`, `subtotal`, `iva_rate`, `iva_amount`, `total`, `payment_method`, `status`, `created_at` | Factura |
| `invoice_items` | `id`, `invoice_id FK`, `item_type(product/service)`, `product_id FK?`, `service_id FK?`, `description`, `quantity`, `unit_price`, `line_total` | Detalle de factura |

### Relaciones y reglas de negocio
- `clients 1:N pets`
- `pets 1:N expedientes` (propuesta: 1 expediente activo por mascota; órdenes/facturas asociadas).
- `expedientes 1:N service_orders`
- `expedientes/clients 1:N invoices`, `invoices 1:N invoice_items`
- **Cerrar orden de servicio**: transacción que marca `service_orders.status = cerrada`, setea `closed_at`, y actualiza `expedientes.status = atendido`.
- **Facturación**: `subtotal = Σ(line_total)`, `iva_amount = subtotal * iva_rate`, `total = subtotal + iva_amount`; registrar `payment_method`.
- **Stock**: al facturar productos, descontar stock en transacción; validar stock suficiente.
- **Integridad**: FKs, índices, `UNIQUE(email)`, checks/validaciones de estado y montos no negativos.

## 6. Módulos por rol

### Admin
- [ ] Login/logout.
- [ ] CRUD empleados (crea cuenta `user` + registro `employee`).
- [ ] CRUD productos/artículos.
- [ ] CRUD servicios.
- [ ] Estadísticas: ventas por periodo, total ingresos, servicios más solicitados/atendidos, filtros por fecha.

### Empleado
- [ ] Login/logout.
- [ ] Mi perfil: editar contraseña, dirección, teléfono, correo.
- [ ] Catálogo de productos y servicios (consulta).
- [ ] Registro de propietario + mascota (primera vez).
- [ ] Expediente: crear/consultar por mascota.
- [ ] Orden de servicio: crear, listar, cerrar.
- [ ] Factura: agregar productos/servicios, calcular IVA/total, forma de pago, emitir.
- [ ] Cierre de atención: cerrar orden => expediente atendido.

### Cliente (PLUS)
- [ ] Registro/login.
- [ ] Consultar productos en venta.
- [ ] Solicitar cita de servicio.
- [ ] Ver mis citas y estado.

## 7. Plan de implementación

### Fase 0 — Preparación
- [ ] Confirmar supuestos (IVA, expediente, entrega SQL, dominio/VPS).
- [ ] Definir nombre de dominio y proveedor VPS/DB.
- [ ] Inicializar estructura `backend/` y `frontend/`.

### Fase 1 — Base técnica
- [ ] Configurar Express, CORS, manejo de errores, logger básico.
- [ ] Configurar Prisma + conexión MySQL + `.env.example`.
- [ ] Crear esquema inicial y migración.
- [ ] Crear seed: admin, datos demo (productos/servicios).
- [ ] Configurar React + Vite + router + cliente API.

### Fase 2 — Autenticación y RBAC
- [ ] Endpoint login/logout/me.
- [ ] Hash de contraseñas con bcrypt.
- [ ] JWT + middleware `auth` y `requireRole`.
- [ ] Guards/rutas protegidas en frontend.
- [ ] Layouts por rol.

### Fase 3 — Módulos Admin
- [ ] CRUD empleados.
- [ ] CRUD productos.
- [ ] CRUD servicios.
- [ ] Validaciones backend/frontend.
- [ ] UI de tablas/formularios.

### Fase 4 — Flujo operativo Empleado
- [ ] Perfil propio (campos permitidos).
- [ ] Alta propietario + mascota.
- [ ] Expediente por mascota.
- [ ] Orden de servicio en expediente.
- [ ] Cerrar orden y marcar expediente atendido (transacción).

### Fase 5 — Facturación
- [ ] Crear factura con items de producto/servicio.
- [ ] Cálculo IVA/total en backend (fuente de verdad).
- [ ] Registro de forma de pago.
- [ ] Descuento de stock transaccional.
- [ ] Vista detalle/imprimible de factura.

### Fase 6 — Estadísticas Admin
- [ ] Endpoint de métricas agregadas.
- [ ] Ventas por periodo / ingresos.
- [ ] Servicios ofrecidos/atendidos.
- [ ] Dashboard con filtros y tarjetas/gráficas.

### Fase 7 — PLUS Cliente
- [ ] Registro/login cliente.
- [ ] Catálogo público o autenticado de productos.
- [ ] Solicitud de cita.
- [ ] Listado de citas del cliente.

### Fase 8 — Deploy y demo
- [ ] Configurar VPS, dominio, DNS.
- [ ] Nginx reverse proxy + HTTPS (Let's Encrypt).
- [ ] PM2 para backend, build frontend.
- [ ] Variables de entorno de producción.
- [ ] Seed/cuentas demo para presentación.
- [ ] Smoke test completo por rol.

### Fase 9 — Cierre
- [ ] Verificar checklist de `INSTRUCCIONES.md`.
- [ ] Lint/build/tests.
- [ ] Exportar `.sql`/diagrama si se requiere para entrega.
- [ ] README con instalación, credenciales demo y URL.

## 8. Deploy demo (dominio)

Checklist mínimo para enseñar link al profesor:

- [ ] `https://<dominio>` carga frontend.
- [ ] `/api/health` responde OK.
- [ ] MySQL con migraciones aplicadas y seed.
- [ ] Cuentas demo: admin, empleado, cliente.
- [ ] CORS/HTTPS/JWT configurados en producción.
- [ ] Backup/export de BD disponible.

## 9. Supuestos y decisiones pendientes

| # | Tema | Propuesta por defecto | Estado |
|---|---|---|---|
| 1 | IVA | 16% configurable por `.env` (`IVA_RATE=0.16`) | Pendiente |
| 2 | Expediente | 1 expediente por mascota; múltiples órdenes/facturas asociadas | Pendiente |
| 3 | Cliente/propietario | El propietario es cliente; cuenta `client` para PLUS | Pendiente |
| 4 | Factura | Comprobante interno (no timbrado fiscal real) | Pendiente |
| 5 | Entrega académica | Incluir migraciones Prisma + export `.sql` | Pendiente |
| 6 | Entorno local | Setup directo Node/MySQL; Docker opcional | Pendiente |
| 7 | Correo/notificaciones | No incluir en MVP salvo requerimiento | Pendiente |

## 10. Criterios de aceptación

- [ ] Admin puede gestionar empleados, productos y servicios.
- [ ] Admin puede ver estadísticas de ventas y servicios.
- [ ] Empleado puede actualizar su perfil y consultar catálogo.
- [ ] Empleado puede registrar propietario/mascota y generar expediente/orden.
- [ ] Empleado puede facturar, calcular IVA, registrar forma de pago.
- [ ] Al cerrar orden de servicio, el expediente queda atendido.
- [ ] Cliente puede consultar productos y solicitar cita (PLUS).
- [ ] Sistema accesible por link/dominio para demo.

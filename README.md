# 🍕 Bella Napoli

Sitio web completo para el restaurante italiano **Bella Napoli**, con sistema de reservas online,
autenticación de usuarios y panel de administración.

- **Frontend**: HTML5, CSS3 y JavaScript moderno (vanilla). Responsive mobile-first, imágenes
  reales de Unsplash, parallax suave en el hero, stagger reveal en scroll y micro-interacciones
  en todas las cards.
- **Backend**: Node.js + Express, API REST con validación (`express-validator`), autenticación
  JWT y contraseñas hasheadas con bcrypt.
- **Base de datos**: MongoDB + Mongoose (modelos `Reserva` y `User`).

---

## 1. Arquitectura

```
bella-napoli/
├── backend/                     # API REST (Node.js + Express)
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── server.js            # Entrada del servidor
│       ├── config/
│       │   ├── db.js            # Conexión a MongoDB
│       │   └── seedAdmin.js     # Crea admin por defecto al arrancar
│       ├── controllers/
│       │   ├── authController.js
│       │   └── reservasController.js
│       ├── middleware/
│       │   ├── auth.js          # requireAuth / requireAdmin (JWT)
│       │   └── validateReserva.js
│       ├── models/
│       │   ├── Reserva.js
│       │   └── User.js
│       └── routes/
│           ├── auth.js
│           └── reservas.js
├── frontend/                    # Sitio estático
│   ├── index.html               # Sitio público
│   ├── admin.html               # Panel de administración
│   ├── css/styles.css
│   └── js/
│       ├── main.js              # Sitio público
│       └── admin.js             # Panel admin
├── .gitignore
└── README.md
```

**Flujo público (cliente):**

1. El usuario navega por Inicio · Carta · Galería · Sobre nosotros · Testimonios · Reservas · Contacto.
2. En *Reservas*, rellena el formulario.
3. El JS hace `POST /api/reservas`, la API valida y guarda la reserva en MongoDB.
4. El frontend muestra la confirmación al instante.

**Flujo admin:**

1. El administrador abre `/admin.html`.
2. Hace login → backend responde con un **JWT** que se guarda en `localStorage`.
3. El panel llama a `GET /api/reservas` (protegida) con el JWT y muestra la tabla.
4. Puede filtrar por fecha/email y eliminar reservas (`DELETE /api/reservas/:id`).

---

## 2. Endpoints de la API

Base: `http://localhost:4000`

| Método | Ruta                   | Protección | Descripción                                       |
| ------ | ---------------------- | ---------- | ------------------------------------------------- |
| GET    | `/api/health`          | Pública    | Healthcheck.                                      |
| POST   | `/api/auth/register`   | Pública    | Registra un usuario (rol `user`).                 |
| POST   | `/api/auth/login`      | Pública    | Login. Devuelve `{ token, user }`.                |
| GET    | `/api/auth/me`         | JWT        | Devuelve el usuario autenticado.                  |
| POST   | `/api/reservas`        | Pública    | Crea una reserva (con validación).                |
| GET    | `/api/reservas`        | Admin      | Lista reservas (filtros `desde`, `hasta`, `email`). |
| DELETE | `/api/reservas/:id`    | Admin      | Elimina una reserva.                              |

### Autenticación

Las rutas protegidas requieren el header:

```
Authorization: Bearer <token>
```

### Ejemplos con `curl`

```bash
# Login (usa las credenciales del admin por defecto)
TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@bellanapoli.es","password":"Admin1234!"}' | jq -r .token)

# Crear una reserva (público)
curl -X POST http://localhost:4000/api/reservas \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Mario Rossi","email":"mario@example.com","fecha":"2027-05-10","hora":"21:00","personas":4}'

# Listar reservas (admin)
curl http://localhost:4000/api/reservas -H "Authorization: Bearer $TOKEN"

# Filtrar por fecha
curl "http://localhost:4000/api/reservas?desde=2027-05-01&hasta=2027-05-31" \
  -H "Authorization: Bearer $TOKEN"

# Eliminar
curl -X DELETE http://localhost:4000/api/reservas/<ID> \
  -H "Authorization: Bearer $TOKEN"
```

### Modelos

**Reserva:**

| Campo     | Tipo    | Reglas                                         |
| --------- | ------- | ---------------------------------------------- |
| nombre    | String  | 2–100 caracteres                               |
| email     | String  | formato email válido                           |
| fecha     | Date    | `YYYY-MM-DD`, no puede ser en el pasado        |
| hora      | String  | `HH:MM` (24h)                                  |
| personas  | Number  | entero entre 1 y 20                            |

**User:**

| Campo        | Tipo    | Reglas                               |
| ------------ | ------- | ------------------------------------ |
| nombre       | String  | 2–100 caracteres                     |
| email        | String  | email válido, único                  |
| passwordHash | String  | hash bcrypt (no se expone en JSON)   |
| role         | String  | `user` o `admin`                     |

---

## 3. Requisitos

- [Node.js](https://nodejs.org/) ≥ 18
- [MongoDB](https://www.mongodb.com/try/download/community) local, o Docker, o [MongoDB Atlas](https://www.mongodb.com/atlas).

---

## 4. Cómo ejecutar el proyecto paso a paso

### 4.1. Clonar e instalar

```bash
git clone <url-del-repo>
cd bella-napoli/backend
npm install
```

### 4.2. Variables de entorno

```bash
cp .env.example .env
```

`.env` (ajusta lo que quieras, especialmente `JWT_SECRET` y las credenciales admin):

```
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/bella_napoli
CORS_ORIGIN=*

JWT_SECRET=cambia-esto-en-produccion-por-un-secreto-largo-y-aleatorio
JWT_EXPIRES_IN=7d

ADMIN_EMAIL=admin@bellanapoli.es
ADMIN_PASSWORD=Admin1234!
ADMIN_NOMBRE=Administrador
```

### 4.3. Arrancar MongoDB

Opción A (Docker, recomendada):

```bash
docker run -d --name bella-mongo -p 27017:27017 mongo:7
```

Opción B (local):

```bash
mongod --dbpath /ruta/a/tu/data/db
```

Opción C: usa una cadena `mongodb+srv://...` de MongoDB Atlas en `MONGODB_URI`.

### 4.4. Arrancar el backend

```bash
# Desde bella-napoli/backend
npm run dev    # con nodemon (desarrollo)
# o
npm start      # producción
```

Al arrancar por primera vez se crea automáticamente el usuario administrador con las
credenciales del `.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`). Verás en consola:

```
✅ Conectado a MongoDB
👤 Admin por defecto creado: admin@bellanapoli.es
🍕 Servidor Bella Napoli escuchando en http://localhost:4000
```

### 4.5. Abrir el frontend

**Opción A — Servido por el backend (más simple):**
Abre <http://localhost:4000> en tu navegador. Express ya sirve `frontend/` como estático.
- Sitio público: <http://localhost:4000/>
- Panel admin: <http://localhost:4000/admin.html>

**Opción B — Sitio estático independiente:**

```bash
# Desde bella-napoli/frontend
python3 -m http.server 5500
```

Abre <http://localhost:5500>. El JS detecta el puerto y apunta al backend en `:4000`.

### 4.6. Probar el flujo completo

1. **Cliente**: ve a la sección **Reservas**, rellena el formulario, confirma.
2. **Admin**: abre <http://localhost:4000/admin.html>, inicia sesión con:
   - Email: `admin@bellanapoli.es`
   - Contraseña: `Admin1234!`
3. Verás la reserva en la tabla. Prueba filtrar y eliminar.

> ⚠️ **Cambia `ADMIN_EMAIL`, `ADMIN_PASSWORD` y `JWT_SECRET` antes de desplegar en producción.**

---

## 5. Buenas prácticas aplicadas

- **Separación de capas**: rutas / controladores / modelos / middleware.
- **Doble validación**: `express-validator` en la capa HTTP + validadores del esquema Mongoose.
- **Contraseñas hasheadas con bcrypt** (factor 10) y campo `passwordHash` con `select: false`.
- **JWT firmado** con `JWT_SECRET` y expiración configurable.
- **Middleware de autorización** (`requireAuth`, `requireAdmin`) reutilizable.
- **CORS** configurable por variable de entorno.
- **Manejo centralizado de errores** en Express.
- **Frontend accesible**: `aria-live` en feedback del formulario, `aria-label` en el toggle, soporte
  de `prefers-reduced-motion`.
- **Animaciones performantes**: `IntersectionObserver` para el reveal, `requestAnimationFrame`
  para el parallax.
- **Seguridad frontend**: escape de HTML antes de inyectar datos en la tabla de admin.

---

## 6. Próximos pasos sugeridos

- Gestión de usuarios desde el panel admin (promover a admin, desactivar).
- Edición de reservas (PATCH).
- Envío de email de confirmación (Nodemailer + SMTP o SendGrid).
- Tests con Jest + Supertest.
- Despliegue: backend en Render/Railway/Fly.io, frontend en Vercel/Netlify, BD en MongoDB Atlas.

---

© Bella Napoli · Proyecto de ejemplo.

# Pharma Loyal — Sistema de acumulación de puntos

Sistema local para gestionar puntos de fidelidad de clientes de farmacia.

## Stack

- **Frontend:** React 18 + Vite + Tailwind CSS
- **Backend:** Node.js + Express
- **Base de datos:** PostgreSQL + Prisma ORM
- **Arranque automático:** PM2

---

## Requisitos previos

Instalar antes de continuar:

1. **Node.js 20+** → https://nodejs.org
2. **PostgreSQL 16** → https://www.postgresql.org/download/windows/
3. **PM2** (global): `npm install -g pm2`

---

## Instalación inicial

### 1. Clonar / copiar el proyecto

Asegúrate de que la carpeta esté en tu escritorio o donde prefieras.

### 2. Crear la base de datos en PostgreSQL

Abre pgAdmin o psql y ejecuta:

```sql
CREATE DATABASE pharma_loyal;
CREATE USER pharma_user WITH PASSWORD 'tu_password_seguro';
GRANT ALL PRIVILEGES ON DATABASE pharma_loyal TO pharma_user;
```

### 3. Configurar variables de entorno

Copia el archivo de ejemplo y ajusta los valores:

```bash
cd backend
copy .env.example .env
```

Edita `backend/.env`:

```env
DATABASE_URL="postgresql://pharma_user:tu_password_seguro@localhost:5432/pharma_loyal"
JWT_SECRET="genera-una-cadena-larga-y-aleatoria-aqui"
PORT=3001
NODE_ENV=production
```

### 4. Instalar dependencias y preparar la base de datos

Desde la raíz del proyecto:

```bash
npm run install:all
npm run db:migrate
npm run db:seed
```

### 5. Construir el frontend

```bash
npm run build
```

---

## Usuarios por defecto (después del seed)

| Usuario | Contraseña | Rol |
|---|---|---|
| `admin` | `admin123` | Administrador |
| `dependiente` | `dependiente123` | Dependiente |

> **Importante:** Cambia las contraseñas después del primer inicio de sesión.

---

## Ejecución en desarrollo

Para desarrollar con recarga en caliente:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:3001/api

---

## Ejecución en producción (arranque automático con Windows)

### Opción A: PM2 como servicio de Windows

```bash
# Instalar PM2 Windows Service
npm install -g pm2-windows-service
pm2-service-install

# Iniciar la app con PM2
pm2 start ecosystem.config.cjs
pm2 save

# Verificar estado
pm2 status
pm2 logs pharma-loyal-api
```

Después de esto, el servidor arranca automáticamente con Windows.

El dependiente solo abre el navegador y va a: **http://localhost:3001**

### Opción B: Script de inicio rápido

Crea un archivo `iniciar.bat` en el escritorio:

```batch
@echo off
cd /d C:\Users\TuUsuario\Desktop\pharma-loyal
pm2 start ecosystem.config.cjs
start chrome http://localhost:3001
```

---

## Estructura del proyecto

```
pharma-loyal/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # Modelos de la base de datos
│   │   └── seed.js            # Datos iniciales
│   └── src/
│       ├── controllers/       # Lógica de negocio
│       ├── routes/            # Definición de rutas API
│       ├── middleware/        # Auth, errores
│       ├── config/            # Prisma client
│       └── server.js          # Entrada principal
├── frontend/
│   └── src/
│       ├── context/           # AuthContext
│       ├── pages/             # Páginas principales
│       ├── components/        # Layout y UI
│       └── services/          # Cliente HTTP (axios)
├── ecosystem.config.cjs       # Config PM2
└── package.json               # Scripts raíz
```

---

## API endpoints

### Autenticación
- `POST /api/auth/login` — Login
- `GET  /api/auth/me` — Usuario actual

### Clientes
- `GET  /api/clientes` — Lista (con búsqueda y paginación)
- `GET  /api/clientes/:id` — Detalle con historial
- `POST /api/clientes` — Crear
- `PUT  /api/clientes/:id` — Actualizar
- `DELETE /api/clientes/:id` — Eliminar (admin)

### Transacciones
- `GET  /api/transacciones` — Lista global
- `POST /api/transacciones/acumular` — Acumular puntos por compra
- `POST /api/transacciones/canjear` — Canjear puntos
- `POST /api/transacciones/ajustar` — Ajuste manual (admin)

### Configuración
- `GET  /api/configuracion` — Leer parámetros
- `PUT  /api/configuracion` — Actualizar parámetro (admin)

---

## Migración futura a la nube

Cuando estés listo:

1. **Base de datos:** Supabase o Railway PostgreSQL (managed, con tier gratuito)
2. **Backend:** Railway o Render — sube el código, configura la `DATABASE_URL` apuntando a la nube
3. **Frontend:** Vercel o Netlify — `npm run build` y deploy automático desde Git

No necesitarás cambiar ningún código, solo las variables de entorno.

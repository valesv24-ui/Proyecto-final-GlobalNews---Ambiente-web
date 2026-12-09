# AGENTS.md

## Integrantes
- **Valery Salas Vargas**: Arquitectura, base de datos, autenticación y roles, manejo de errores, README.
- **Maria Raquel Araya Granados**: Módulo de noticias y categorías.
- **Maykel Andres Meoño Gonzalez**: Publicidad, widgets de API externa e identidad visual.

## Architecture & Tech Stack
- **Structure**: `/client` (React/Vite) and `/server` (Express/Node).
- **Frontend**: React 19, Tailwind CSS v4, Vite, React Router (`client/src/router`), Leaflet/react-leaflet (maps), lucide-react (icons). Linter: **oxlint** (`npm run lint`), not ESLint.
- **Backend**: Express 5, TypeScript (strict, ESM — `"type": "module"`, NodeNext: relative imports **must** end in `.js`), PostgreSQL (`pg`), Zod 4 (validation messages configured in Spanish via `src/config/zod.ts`), bcrypt, jsonwebtoken, multer, cors, dotenv.
- **Server layering**: `routes → controllers → services → models`; cross-cutting code in `validators/` (Zod), `middlewares/`, `types/`, `utils/errores.ts` (custom Error classes).
- **Client layering**: `pages/`, `components/`, `layouts/`, `context/` + `hooks/` (session via `AuthProvider`/`useAuth`), `services/` (fetch calls), `types/`.
- **API**: REST at `http://localhost:3001/api`. Health check: `GET /api/salud`. Client dev server: `http://localhost:5173` (two terminals must run at once).

## Critical Setup & Running
- **Database**: Manually create a PostgreSQL database named `globalnews` before running any scripts.
- **Env files**: Both sides ship a template — copy `.env.example` → `.env` in `/server` and `/client` first. `.env` files are gitignored.
- **Environment Variables**:
  - **Server** (`/server/.env`):
    - **Mandatory**: `JWT_SECRET` (Generate one: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`). Without it the server refuses to start.
    - **Others** (all have defaults in `src/config/env.ts`): `PORT` (3001), `NODE_ENV`, `CLIENT_URL` (CORS allow-origin, `http://localhost:5173`), `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_EXPIRES_IN` (8h).
    - **Optional widgets**: `WIDGET_UBICACION`, `WIDGET_LAT`, `WIDGET_LON` (default: Alajuela, Costa Rica). Open-Meteo and ExchangeRate-API need **no API keys**.
  - **Client** (`/client/.env`): `VITE_API_URL` must point to the API (e.g. `http://localhost:3001/api`).
- **Initialization**: In `/server`, run `npm run db:reset` (= `db:schema` + `db:seed`). **Warning**: `db:schema` drops and recreates all tables (destroys data); `db:seed` truncates and reloads demo data in a transaction.
- **Common Commands**:
  - **Server**: `npm run dev` (tsx watch), `npm run build` (tsc → `dist/`), `npm start`, `npm run db:schema`, `npm run db:seed`, `npm run db:reset`.
  - **Client**: `npm run dev`, `npm run build` (`tsc -b && vite build`), `npm run preview`, `npm run lint` (oxlint).

## Key Implementation Details
- **Roles**: `cliente`, `publicitario`, `administrador` (seeded in `roles`).
- **Authentication**: JWT-based. Client sends `Authorization: Bearer <token>`; token payload is `{ id, rol }`. Middleware chain: `autenticar` (401 if missing/invalid/expired) then `autorizar('rol', ...)` (403 if not allowed).
- **Test Users** (seeded via `db:seed`, password for all: `GlobalNews2026!`):
  - `admin@globalnews.com` (administrador), `cliente@globalnews.com` (cliente, plan Premium), `publicidad@globalnews.com` (publicitario, plan Básico).
- **Responses**: Success `{ "ok": true, "data": ... }`. Errors standardized: `{ "ok": false, "error": { "codigo": number, "mensaje": string, "detalles": any } }` with codes 400 (validation), 401 (auth), 403 (forbidden), 404 (not found), 409 (conflict), 500 (unexpected). `noEncontrado` + `manejadorErrores` middlewares must stay last in `app.ts`.
- **Ad flow**: publications follow `pendiente_pago → pendiente_revision → aprobada / rechazada` (enforced by CHECK + service logic). Admin review endpoint: `PATCH /admin/publicaciones/:id/revision`; approving sets `fecha_inicio`/`fecha_fin` from the package duration; rejected stores `motivo_rechazo`. Only `aprobada` within validity shows on the home page.
- **Payments are simulated**: card number is validated only in the browser and never reaches the server (API receives only the publication id). Test cards: `4242 4242 4242 4242` approved, `4000 0000 0000 0002` declined. `POST /pagos` is transactional (insert pago + state change).
- **File uploads**: `POST /noticias` accepts `multipart/form-data` with optional `imagen` (multer: images only, max 5 MB) stored in `server/public/uploads` (relative path — run scripts from `/server`), served statically by `express.static`; or pass `imagen_url` instead.
- **External widgets** (`src/services/widgetsService.ts`): server acts as proxy with in-memory cache — weather (Open-Meteo) 10 min, exchange rate (ExchangeRate-API) 1 h; stale data is served as fallback if the provider fails. `GET /widgets/buscar-ubicacion` (Nominatim geocoding, admin-only) is **not cached** per Nominatim policy (max 1 req/s).
- **Frontend auth**: `AuthProvider` wraps the whole app; role-guarded pages use `RutaProtegida`.
- **DB Constraints** (`server/database/schema.sql`):
  - Categories with news cannot be deleted (`RESTRICT` → API returns 409).
  - Deleting news cascades to its keyword relations (`CASCADE`); deleting an author sets the news author to `NULL` (`SET NULL`).
  - Deleting a user cascades to their publications and payments; deleting a package is `RESTRICT` if referenced.
  - One payment max per publication (`pagos.publicacion_id UNIQUE`); payment cascade-deletes with the publication.
  - News coordinates: lat/lng must both be set or both null, within range (CHECK); `chk_publicaciones_fechas` ensures `fecha_fin >= fecha_inicio`.
  - Triggers keep `actualizado_en` fresh on `usuarios`, `noticias`, `publicaciones_publicitarias`; GIN full-text index for Spanish news search (`to_tsvector('spanish', ...)`).

## Reference
- `README.md` — installation, env vars, full API docs, DB diagram, troubleshooting.
- `docs/API.md` — additional API documentation; `docs/PRUEBAS.md` — testing notes.
- `MANUAL_USUARIO.md` — user guide per role.
- `EnunciadoDelProyecto.md`, `ProyectoConsideraciones.md`, `Division de tareas.md` — course requirements and task split.
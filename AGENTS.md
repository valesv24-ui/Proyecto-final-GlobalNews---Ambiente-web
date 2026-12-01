# AGENTS.md

## Integrantes
- **Valery Salas Vargas**: Arquitectura, base de datos, autenticación y roles, manejo de errores, README.
- **Maria Raquel Araya Granados**: Módulo de noticias y categorías.
- **Maykel Andres Meoño Gonzalez**: Publicidad, widgets de API externa e identidad visual.

## Architecture & Tech Stack
- **Structure**: `/client` (React/Vite) and `/server` (Express/Node).
- **Frontend**: React 19, Tailwind CSS v4, Vite, React Router.
- **Backend**: Express 5, TypeScript (strict), PostgreSQL (`pg`), Zod.
- **API**: REST via `http://localhost:3001/api`.

## Critical Setup & Running
- **Database**: Manually create a PostgreSQL database named `globalnews` before running any scripts.
- **Environment Variables**:
  - **Server**: Requires `.env` in `/server`.
    - **Mandatory**: `JWT_SECRET` (Generate one: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`).
    - **Others**: `PORT`, `NODE_ENV`, `CLIENT_URL`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_EXPIRES_IN`.
  - **Client**: Requires `.env` in `/client`. `VITE_API_URL` must point to the API.
- **Initialization**:
  - In `/server`, run `npm run db:reset` to create schema and seed data.
- **Common Commands**:
  - **Server**: `npm run dev` (dev), `npm run build` (build), `npm start` (prod), `npm run db:reset` (wipe/seed).
  - **Client**: `npm run dev` (dev), `npm run build` (build), `npm run preview` (preview), `npm run lint` (lint).

## Key Implementation Details
- **Authentication**: JWT-based. Client must send `Authorization: Bearer <token>`.
- **Test Users**: Seeded via `db:seed`. Password for all: `GlobalNews2026!`.
- **Error Response**: Standardized format: `{ "ok": false, "error": { "codigo": number, "mensaje": string, "detalles": any } }`.
- **DB Constraints**:
  - Categories with news cannot be deleted (`RESTRICT`).
  - Deleting news cascades to its keyword relations (`CASCADE`).
  - Deleting an author sets the news author to `NULL` (`SET NULL`).

## Reference
- See `README.md` for full installation details and API documentation.

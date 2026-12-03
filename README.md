# Currícula · CV Builder

App web para crear currículums, guardarlos en Postgres (PGlite en local), buscar por nombre, editar y descargar PDF.

## v2

- 4 plantillas PDF: `sidebar`, `twocolumn`, `minimal`, `navy`
- Foto de perfil con recorte + brillo/contraste/saturación (se guarda con el CV)
- Auth por Cursor identity (`owner_id`); sin listado público

## Stack

- Next.js App Router + TypeScript
- Postgres vía `cursor-app.json` + `migrations/`
- `pg` + `@electric-sql/pglite` (`src/lib/db.ts`)
- PDF con `@react-pdf/renderer`

## Cómo correr

```bash
cd /agent/cv-builder
env -u DATABASE_URL npm install
env -u DATABASE_URL npm run dev
```

Abre [http://127.0.0.1:3000](http://127.0.0.1:3000).

Sin `DATABASE_URL` usa PGlite en memoria y aplica las migraciones al arrancar. Con datos de ejemplo (Ana Sofía Méndez, Luis Herrera Campos) si la tabla está vacía.

## Scripts

- `npm run dev` — desarrollo
- `npm run build` — build + `scripts/migrate.mjs` (migra solo si hay `DATABASE_URL`)
- `npm start` — producción

## Rutas

- `/` — listado + búsqueda por nombre
- `/cvs/new` — crear
- `/cvs/[id]` — detalle + PDF + eliminar
- `/cvs/[id]/edit` — editar
- `GET/POST /api/cvs`
- `GET/PUT/DELETE /api/cvs/[id]`
- `GET /api/cvs/[id]/pdf`

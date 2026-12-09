# GlobalNews

Sistema web de publicación de noticias desarrollado como Proyecto Final del curso **Programación en Ambiente Web II** (III Cuatrimestre 2026, UTN Sede San Carlos), profesora Milena Vargas Blanco.

Los **clientes** consultan, buscan y filtran noticias; los **clientes publicitarios** compran paquetes de pauta y publican anuncios que quedan pendientes de revisión; los **administradores** gestionan noticias y categorías y aprueban las publicaciones.

## Integrantes

| Integrante | Responsabilidad |
|---|---|
| Valery Salas Vargas | Arquitectura, base de datos, autenticación y roles, manejo de errores, README |
| Maria Raquel Araya Granados | Módulo de noticias y categorías |
| Maykel Andres Meoño Gonzalez | Publicidad, widgets de API externa e identidad visual |

## Tecnologías

| Capa | Tecnologías |
|---|---|
| Backend | Node.js, Express 5, TypeScript (modo `strict`), arquitectura por capas (rutas → controladores → servicios → modelos) |
| Base de datos | PostgreSQL con la librería `pg` |
| Seguridad | `bcrypt` para cifrar contraseñas, JWT (`jsonwebtoken`) para la sesión, control de acceso por roles |
| Validación | Zod (mensajes en español) |
| Frontend | React 19, Vite, TypeScript, React Router, Tailwind CSS v4 |
| Widgets y mapas | Open-Meteo (clima, sin llave), ExchangeRate-API (tipo de cambio), OpenStreetMap + Leaflet (mapa de la noticia) y Nominatim (geocodificación) |

## Decisiones del proyecto

| Decisión | Elección | Motivo |
|---|---|---|
| Nombre | **GlobalNews** | Es el nombre que propone el enunciado y refleja un portal de noticias de alcance general. |
| API externa del widget | **Open-Meteo** (clima) y **ExchangeRate-API** (tipo de cambio) | Son gratuitas y no requieren llave ni tarjeta, así que no hay credenciales que proteger en el repositorio. El servidor las consulta como intermediario (proxy), guarda el resultado en memoria (10 minutos el clima, 1 hora el tipo de cambio) y, si el proveedor falla, sirve el último dato disponible para que la página no se rompa. |
| API de mapa | **OpenStreetMap** con **Leaflet**, y **Nominatim** para buscar coordenadas | Son gratuitas y sin tarjeta, a diferencia de Google Maps. Nominatim lo usa solo el administrador al crear una noticia, para completar latitud y longitud a partir del nombre del lugar. |
| Interfaz | **React 19** con Vite (no EJS) | Permite armar la interfaz con componentes reutilizables y rutas protegidas según el rol, y mantener la API REST separada de la interfaz. |

## Estructura del proyecto

```
├── server/                    API REST (Express + TypeScript)
│   ├── database/schema.sql    Tablas, relaciones e índices
│   ├── scripts/               Ejecutar el esquema y cargar datos de prueba
│   └── src/
│       ├── config/            Variables de entorno, conexión a PostgreSQL, Zod
│       ├── routes/            Definición de rutas por módulo
│       ├── controllers/       Leen la petición y envían la respuesta
│       ├── services/          Lógica de negocio
│       ├── models/            Consultas SQL
│       ├── middlewares/       Autenticación, roles, validación y errores
│       ├── validators/        Esquemas de Zod
│       ├── types/             Interfaces y tipos de TypeScript
│       └── utils/             Clases de error
└── client/                    Interfaz (React + Vite)
    └── src/
        ├── pages/             Páginas (una por ruta)
        ├── components/        Componentes reutilizables
        ├── layouts/           Estructura común (Navbar + Footer)
        ├── context/, hooks/   Sesión del usuario (AuthProvider, useAuth)
        ├── services/          Llamadas a la API con fetch
        └── types/             Tipos de TypeScript
```

## Requisitos

- [Node.js](https://nodejs.org/) 22 o superior (versión LTS)
- [PostgreSQL](https://www.postgresql.org/download/) 14 o superior (con pgAdmin)
- Git

## Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/valesv24-ui/Proyecto-final-GlobalNews---Ambiente-web.git
cd Proyecto-final-GlobalNews---Ambiente-web
```

### 2. Crear la base de datos

En pgAdmin: clic derecho en **Databases → Create → Database...**, nombre `globalnews`, y **Save**.

### 3. Configurar y preparar el backend

```bash
cd server
npm install
copy .env.example .env        # en Linux/Mac: cp .env.example .env
```

Edite `server/.env` con sus datos (ver [Variables de entorno](#variables-de-entorno)) y luego cree las tablas con los datos de prueba:

```bash
npm run db:reset
```

### 4. Configurar el frontend

```bash
cd ../client
npm install
copy .env.example .env        # en Linux/Mac: cp .env.example .env
```

### 5. Ejecutar

Se necesitan **dos terminales** abiertas al mismo tiempo:

```bash
# Terminal 1 - API
cd server
npm run dev        # http://localhost:3001

# Terminal 2 - Interfaz
cd client
npm run dev        # http://localhost:5173
```

Abra **http://localhost:5173**. Si la página de inicio muestra "API de GlobalNews funcionando" en verde, todo está conectado.

## Variables de entorno

### `server/.env`

| Variable | Descripción | Ejemplo |
|---|---|---|
| `PORT` | Puerto de la API | `3001` |
| `NODE_ENV` | `development` muestra detalles de los errores; `production` los oculta | `development` |
| `CLIENT_URL` | URL del frontend permitida por CORS | `http://localhost:5173` |
| `DB_HOST` | Servidor de PostgreSQL | `localhost` |
| `DB_PORT` | Puerto de PostgreSQL (ver en pgAdmin → Properties → Connection) | `5432` |
| `DB_USER` | Usuario de PostgreSQL | `postgres` |
| `DB_PASSWORD` | Contraseña de ese usuario | _(la suya)_ |
| `DB_NAME` | Nombre de la base de datos | `globalnews` |
| `JWT_SECRET` | Clave para firmar los tokens. **Obligatoria**: sin ella el servidor no arranca | _(texto aleatorio largo)_ |
| `JWT_EXPIRES_IN` | Duración de la sesión | `8h` |
| `WIDGET_UBICACION` | Nombre de la ubicación que muestra el widget del clima. Opcional | `Alajuela, Costa Rica` |
| `WIDGET_LAT` / `WIDGET_LON` | Coordenadas del clima. Opcionales: si se omiten se usan las de Alajuela. Open-Meteo no requiere llave | `10.0155` / `-84.2123` |

Para generar un `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### `client/.env`

| Variable | Descripción | Ejemplo |
|---|---|---|
| `VITE_API_URL` | URL base de la API | `http://localhost:3001/api` |

> Los archivos `.env` no se suben al repositorio (están en `.gitignore`). Solo se suben los `.env.example`.

## Comandos

### Backend (`server/`)

| Comando | Qué hace |
|---|---|
| `npm run dev` | Inicia la API en modo desarrollo (se reinicia al guardar cambios) |
| `npm run build` | Compila TypeScript a JavaScript en `dist/` |
| `npm start` | Ejecuta la versión compilada |
| `npm run db:schema` | Borra y vuelve a crear todas las tablas (**elimina los datos**) |
| `npm run db:seed` | Carga los datos de prueba |
| `npm run db:reset` | `db:schema` + `db:seed` |

### Frontend (`client/`)

| Comando | Qué hace |
|---|---|
| `npm run dev` | Inicia la interfaz en modo desarrollo |
| `npm run build` | Revisa los tipos y genera la versión de producción en `dist/` |
| `npm run lint` | Revisa el código con oxlint |

## Usuarios de prueba

Se crean con `npm run db:seed`. Contraseña de todos: **`GlobalNews2026!`**

| Correo | Rol |
|---|---|
| `admin@globalnews.com` | Administrador |
| `cliente@globalnews.com` | Cliente (plan Premium) |
| `publicidad@globalnews.com` | Cliente publicitario (plan Básico) |

## Manual de usuario

La guía paso a paso para cada rol (cliente, publicitario y administrador) está en [MANUAL_USUARIO.md](MANUAL_USUARIO.md).

## Base de datos

```mermaid
erDiagram
    roles ||--o{ usuarios : tiene
    planes_suscripcion |o--o{ usuarios : suscribe
    categorias ||--o{ noticias : clasifica
    usuarios |o--o{ noticias : escribe
    noticias ||--o{ noticia_palabra_clave : tiene
    palabras_clave ||--o{ noticia_palabra_clave : etiqueta
    usuarios ||--o{ publicaciones_publicitarias : crea
    paquetes_pauta ||--o{ publicaciones_publicitarias : contratado_en
    usuarios |o--o{ publicaciones_publicitarias : revisa
    publicaciones_publicitarias ||--o| pagos : se_paga_con
    usuarios ||--o{ pagos : realiza
```

Reglas de integridad principales:

- No se puede eliminar una **categoría** que todavía tiene noticias (`ON DELETE RESTRICT`).
- Al eliminar una **noticia**, se eliminan sus relaciones con palabras clave (`ON DELETE CASCADE`).
- Si se elimina el administrador autor de una noticia, la noticia se conserva (`ON DELETE SET NULL`).
- Las publicaciones siguen el flujo `pendiente_pago → pendiente_revision → aprobada / rechazada`, controlado con `CHECK`.
- Latitud y longitud deben estar dentro de su rango y registrarse juntas.

El script completo, con comentarios, está en [`server/database/schema.sql`](server/database/schema.sql).

## API

URL base: `http://localhost:3001/api`

Las rutas protegidas requieren el encabezado `Authorization: Bearer <token>`. El token se obtiene en `/auth/login` o `/auth/registro`.

#### Widgets de API externa

El servidor consulta las APIs externas por encargo del frontend (proxy), con resultados guardados en memoria (clima 10 min, tipo de cambio 1 h). Si el proveedor falla y hay un dato anterior, se sirve ese. Open-Meteo y ExchangeRate-API son gratuitas y **no requieren llave**.

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/widgets/clima` | Público | Clima actual (Open-Meteo): temperatura, sensación, humedad, descripción en español e ícono. Ubicación configurable con `WIDGET_*` |
| GET | `/widgets/tipo-cambio` | Público | Colones por dólar y por euro (ExchangeRate-API, acceso abierto, referencial) |
| GET | `/widgets/buscar-ubicacion?q=texto` | Administrador | Geocodificación con Nominatim (OpenStreetMap): devuelve latitud, longitud y nombre para el formulario de noticias. Respuesta no se cachea (política de Nominatim: máximo 1 petición por segundo) |

Respuesta exitosa: `{ "ok": true, "data": { ... } }`. Errores: `502` si el proveedor externo no responde o devuelve algo inesperado y `404` si Nominatim no encuentra la ubicación buscada.

#### Mapa de la noticia

Las noticias pueden guardar latitud y longitud (campo opcional `lat`/`lng`, validado y con rango CHECK en la base de datos). La vista de detalle muestra un mapa de **OpenStreetMap con Leaflet** (`react-leaflet`); el administrador obtiene las coordenadas con el botón "Buscar coordenadas de la ubicación" del formulario.

### Autenticación y planes

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/salud` | Público | Verifica que la API esté funcionando |
| GET | `/planes` | Público | Lista los planes de suscripción |
| POST | `/auth/registro` | Público | Crea una cuenta (`cliente` o `publicitario`) y devuelve el token |
| POST | `/auth/login` | Público | Inicia sesión y devuelve el token |
| GET | `/auth/perfil` | Con sesión | Datos del usuario que inició sesión |

Ejemplo de cuerpo para `/auth/registro`:

```json
{
  "nombre": "Valery Salas",
  "correo": "valery@correo.com",
  "contrasena": "Clave1234",
  "confirmarContrasena": "Clave1234",
  "planId": 2,
  "rol": "cliente"
}
```

### Noticias y categorías

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/noticias` | Público | Lista noticias. Filtros por consulta: `?categoriaId=` y `?busqueda=` (título, contenido o palabras clave) |
| GET | `/noticias/:id` | Público | Noticia completa con categoría, autor y palabras clave |
| POST | `/noticias` | Administrador | Crea la noticia. Formulario `multipart/form-data` con campo opcional `imagen` (archivo) o `imagen_url` |
| PUT | `/noticias/:id` | Administrador y publicitario | Actualiza la noticia (el publicitario solo en la práctica mediante su propio flujo) |
| DELETE | `/noticias/:id` | Administrador y publicitario | Elimina la noticia y sus relaciones con palabras clave |
| GET | `/categorias` · `/categorias/:id` | Público | Lista y detalle de categorías |
| POST · PUT · DELETE | `/categorias[/:id]` | Administrador | Crear, editar y eliminar categorías. No se elimina una categoría con noticias (`409`) |

### Publicidad y pagos

Flujo de pauta: el publicitario elige un **paquete**, escribe el contenido, **paga** (pasarela simulada) y queda `pendiente_revision`; el administrador la **aprueba** (se fijan `fecha_inicio` = hoy y `fecha_fin` = hoy + duración del paquete) o la **rechaza** con motivo. Solo las publicaciones `aprobadas` dentro de su vigencia se muestran en la columna de publicidad del Inicio.

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/paquetes` | Público | Paquetes de pauta activos (nombre, precio, duración en días) |
| POST | `/publicaciones` | Publicitario | Crea la publicación a partir del contenido escrito. Nace en `pendiente_pago` |
| GET | `/publicaciones/mias` | Publicitario | Publicaciones propias con su estado (incluye motivo de rechazo) |
| GET | `/publicaciones/aprobadas` | Público | Publicidad aprobada y vigente: la columna derecha del Inicio |
| GET | `/admin/publicaciones` | Administrador | Bandeja de revisión: todo lo ya pagado (pendiente, aprobada o rechazada) |
| PATCH | `/admin/publicaciones/:id/revision` | Administrador |aprueba o rechaza. Body: `{ "resultado": "aprobada" }` o `{ "resultado": "rechazada", "motivo": "..." }`. `409` si ya fue revisada |
| POST | `/pagos` | Publicitario | Registra el pago simulado de una publicación propia en `pendiente_pago` (transacción con `INSERT` en `pagos` + cambio de estado). `409` si ya fue pagada |

**Importante:** el pago es **simulado** (modo sandbox). El número de la tarjeta se valida solo en el navegador y **nunca viaja ni se guarda en el servidor**: la API recibe únicamente el id de la publicación a pagar. En el formulario de pago, `4242 4242 4242 4242` simula un pago aprobado y `4000 0000 0000 0002` uno rechazado.

### Formato de errores

Todos los errores responden con el mismo formato:

```json
{ "ok": false, "error": { "codigo": 400, "mensaje": "Los datos enviados no son válidos",
  "detalles": [ { "campo": "correo", "mensaje": "Introduce un correo electrónico válido" } ] } }
```

| Código | Cuándo ocurre |
|---|---|
| `400` | Datos inválidos (validación de Zod, JSON mal formado, valores fuera de rango) |
| `401` | Sin token, token alterado o vencido, o credenciales incorrectas |
| `403` | Con sesión, pero el rol no tiene permiso |
| `404` | La ruta o el recurso no existe |
| `409` | Conflicto con datos existentes (correo repetido, registro relacionado) |
| `500` | Error inesperado del servidor (se registra en consola sin detener la API) |

## Uso de inteligencia artificial

Declaración de uso de IA como herramienta de apoyo (criterio 21). La IA se usó como apoyo para consultar, revisar y corregir; no como sustituto del trabajo propio. Cada integrante revisó, adaptó y puede explicar el código que integró, y declara abajo qué herramienta usó, para qué y en qué archivos. Los módulos de cada persona están en la sección «Integrantes».

| Integrante | Herramienta | Para qué se usó | Archivos |
|---|---|---|---|
| Maykel Meoño | Claude (Anthropic) | Revisión general del proyecto frente a la rúbrica; favicon propio; paleta aplicada de forma consistente; año del Footer fuera del componente; 404 al eliminar una categoría inexistente; actualización del manual de usuario (categorías); apoyo para resolver un conflicto de Git | `client/public/favicon.svg`, `client/src/components/Footer.tsx`, clases de color en pantallas de noticias, categorías, login y registro, `server/src/models/categoriaModel.ts`, `MANUAL_USUARIO.md`, `docs/Manual-de-usuario-GlobalNews.pdf` |
| Valery Salas | Claude (Anthropic) | Revisión del proyecto frente a la rúbrica y a las tareas de su módulo; creación de código y correcciones en las secciones de su módulo que presentaban fallos | `server/src/config/`, `server/src/middlewares/` (auth, validar, manejadorErrores, noEncontrado), `server/src/utils/errores.ts`, módulo de autenticación y planes, `server/database/schema.sql`, `server/scripts/`, esqueleto de `client/` (api.ts, router, AuthProvider, RutaProtegida, login, registro, perfil), `README.md`, `.env.example`, `.gitignore` |
| Maria Raquel Araya | Claude (Anthropic) | Revisión del proyecto frente a la rúbrica y a las tareas de su módulo; creación de código y correcciones en las secciones de su módulo que presentaban fallos | Archivos de su módulo: CRUD de noticias y categorías, búsqueda, filtros, imágenes y mapa |

## Solución de problemas

| Mensaje | Solución |
|---|---|
| `Falta la variable de entorno JWT_SECRET` | Agregue `JWT_SECRET` a `server/.env` |
| `ECONNREFUSED ... 5432` | PostgreSQL está apagado o usa otro puerto: revise `DB_PORT` |
| `password authentication failed` | `DB_PASSWORD` no coincide con la contraseña de PostgreSQL |
| `database "globalnews" does not exist` | Cree la base de datos en pgAdmin |
| La página dice "No se pudo conectar con el servidor" | La API (terminal 1) no está corriendo |
| `Cannot GET /` en `localhost:3001` | Es normal: la API solo responde en `/api/...` |

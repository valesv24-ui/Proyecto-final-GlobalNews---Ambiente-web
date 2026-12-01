# Contrato de la API — GlobalNews

Documento de referencia de todos los endpoints del servidor (tarea compartida C2). Describe lo que el código **hace hoy**: rutas, quién puede llamarlas, qué se envía, qué se responde y qué códigos HTTP devuelve.

- **URL base:** `http://localhost:3001/api` (el cliente corre en `http://localhost:5173`).
- **Formato:** JSON (`Content-Type: application/json`), excepto la creación y edición de noticias, que usa `multipart/form-data` por la imagen.
- **Autenticación:** el token JWT que devuelven `/auth/registro` y `/auth/login` se envía en la cabecera `Authorization: Bearer <token>`. Dura 8 horas.
- **Roles:** `cliente`, `publicitario` y `administrador`. En la tabla de cada módulo, «Público» significa que no necesita sesión.

## 1. Convenciones

### Respuesta exitosa

Todas llevan `"ok": true`. La forma del resto del cuerpo depende del módulo (ver cada endpoint):

| Módulo | Forma |
|---|---|
| Auth | `{ "ok": true, "token": "…", "usuario": { … } }` y `{ "ok": true, "usuario": { … } }` |
| Planes | `{ "ok": true, "planes": [ … ] }` |
| Noticias, categorías, widgets | `{ "ok": true, "data": … }` |
| Paquetes, publicaciones, pagos | `{ "ok": true, "data": { "<nombre>": … } }` |
| Salud | `{ "estado": "ok", "mensaje": "…" }` (sin `ok`) |

### Respuesta de error (todas las rutas)

```json
{
  "ok": false,
  "error": {
    "codigo": 400,
    "mensaje": "Los datos enviados no son válidos",
    "detalles": [ { "campo": "contrasena", "mensaje": "Debe contener al menos una letra mayúscula" } ]
  }
}
```

`detalles` solo aparece cuando hay información adicional (por ejemplo, los errores campo por campo de la validación con Zod).

### Códigos HTTP

| Código | Cuándo ocurre |
|---|---|
| 200 | Consulta o actualización correcta |
| 201 | Recurso creado (registro, noticia, categoría, publicación, pago) |
| 204 | Eliminación correcta (sin cuerpo) |
| 400 | Datos inválidos (falla la validación), ID inválido o JSON mal formado |
| 401 | Sin sesión, token inválido o vencido, o credenciales incorrectas |
| 403 | La sesión es válida pero el rol no puede usar ese endpoint |
| 404 | El recurso o la ruta no existe |
| 409 | Conflicto: correo ya registrado, publicación ya pagada o ya revisada, registro con datos relacionados |
| 500 | Error inesperado del servidor (el cuerpo no expone detalles) |
| 502 | Falla de un servicio externo (clima, tipo de cambio o geocodificación) |

Los errores de PostgreSQL conocidos se traducen automáticamente: `23505` → 409, `23503` → 409, `23502`, `23514`, `22P02` y `22001` → 400.

### Tipos de datos usados

- Los `NUMERIC` de la base de datos (precios, montos) viajan como **texto**: `"50.00"`.
- Las fechas de vigencia de la publicidad (`fecha_inicio`, `fecha_fin`) son texto `AAAA-MM-DD`. Las marcas de tiempo (`creado_en`) son ISO 8601.
- `tipo` de una publicación: `ficha_negocio` | `anuncio_producto` | `publirreportaje`.
- `estado` de una publicación: `pendiente_pago` | `pendiente_revision` | `aprobada` | `rechazada`.

---

## 2. Estado del servidor

| Método | Ruta | Acceso | Respuesta |
|---|---|---|---|
| GET | `/salud` | Público | `200 { "estado": "ok", "mensaje": "API de GlobalNews funcionando" }` |

## 3. Autenticación y planes

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| POST | `/auth/registro` | Público | Crea la cuenta e inicia sesión |
| POST | `/auth/login` | Público | Inicia sesión |
| GET | `/auth/perfil` | Cualquier usuario con sesión | Datos actualizados del usuario |
| GET | `/planes` | Público | Planes de suscripción activos |

### POST `/auth/registro`

Cuerpo:

```json
{
  "nombre": "Ana Mora",
  "correo": "ana@correo.com",
  "contrasena": "Clave2026",
  "confirmarContrasena": "Clave2026",
  "planId": 1,
  "rol": "cliente"
}
```

| Campo | Regla |
|---|---|
| `nombre` | Texto de 3 a 100 caracteres |
| `correo` | Correo válido (se guarda en minúsculas) |
| `contrasena` | De 8 a 72 caracteres, con al menos una mayúscula y un número |
| `confirmarContrasena` | Igual a `contrasena` |
| `planId` | Número entero positivo: un plan activo existente |
| `rol` | `cliente` o `publicitario`; si se omite, `cliente`. **El administrador no puede crearse aquí.** |

Respuestas: `201 { ok, token, usuario }`. Errores: `400` (datos inválidos o plan inexistente) y `409` («Ya existe una cuenta registrada con ese correo»).

`usuario` contiene: `id`, `nombre`, `correo`, `rol`, `plan_id`, `plan`, `activo`, `creado_en` (nunca el hash de la contraseña).

### POST `/auth/login`

Cuerpo: `{ "correo": "ana@correo.com", "contrasena": "Clave2026" }`

Respuestas: `200 { ok, token, usuario }`. Errores: `400` y `401` («Correo o contraseña incorrectos» o «La cuenta está desactivada»).

### GET `/auth/perfil`

Cabecera `Authorization`. Respuestas: `200 { ok, usuario }`, `401`, `404` si el usuario ya no existe.

### GET `/planes`

`200 { ok, planes: [ { id, nombre, descripcion, precio_mensual } ] }`, ordenados por precio. Planes del proyecto: Básico (gratis), Premium ($4.99/mes) y Plus ($9.99/mes).

---

## 4. Noticias

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/noticias` | Público | Lista, con filtros opcionales |
| GET | `/noticias/:id` | Público | Detalle de una noticia |
| POST | `/noticias` | Administrador | Crea una noticia (con imagen) |
| PUT | `/noticias/:id` | Administrador y publicitario (ver sección 10) | Edita una noticia |
| DELETE | `/noticias/:id` | Administrador y publicitario (ver sección 10) | Elimina una noticia |

### GET `/noticias`

Parámetros de consulta (opcionales): `categoriaId` (número) y `busqueda` (texto que se busca en título y contenido).

`200 { ok, data: [ Noticia ] }`, de la más reciente a la más antigua.

`Noticia`:

```json
{
  "id": 1,
  "titulo": "…",
  "resumen": "…",
  "contenido": "…",
  "imagen_url": "/uploads/1733000000-foto.jpg",
  "categoria_id": 2,
  "categoria_nombre": "Tecnología",
  "autor_id": 1,
  "ubicacion_nombre": "Poás, Alajuela, Costa Rica",
  "latitud": 10.08,
  "longitud": -84.23,
  "publicada": true,
  "palabras_clave": ["clima", "San Carlos"],
  "creado_en": "2026-11-20T15:00:00.000Z",
  "actualizado_en": "2026-11-20T15:00:00.000Z"
}
```

`imagen_url` es una ruta relativa: el navegador la resuelve contra el servidor (`http://localhost:3001/uploads/…`).

### GET `/noticias/:id`

`200 { ok, data: Noticia }`. Errores: `400` («ID inválido») y `404` («Noticia no encontrada»).

### POST `/noticias` y PUT `/noticias/:id`

Cabecera `Authorization`. Cuerpo `multipart/form-data`:

| Campo | Obligatorio | Regla |
|---|---|---|
| `titulo` | Sí | 1 a 200 caracteres |
| `resumen` | No | Hasta 400 caracteres |
| `contenido` | Sí | Mínimo 10 caracteres |
| `categoria_id` | Sí | Número entero positivo de una categoría existente |
| `autor_id` | No | Número entero positivo |
| `ubicacion_nombre` | No | Hasta 150 caracteres |
| `latitud` / `longitud` | No | Entre -90 y 90 / entre -180 y 180. **Se envían las dos o ninguna.** |
| `palabras_clave` | No | Texto separado por comas (por ejemplo `clima, San Carlos`); las que no existen se crean |
| `publica` | No | `true` o `false` |
| `imagen` | No | Archivo de imagen (cualquier `image/*`), máximo 5 MB |

Respuestas: `POST` → `201 { ok, data: Noticia }`. `PUT` → `200 { ok, data: Noticia }`; si no se envía una imagen nueva se conserva la anterior. Errores: `400`, `401`, `403`.

### DELETE `/noticias/:id`

`204` sin cuerpo. Errores: `400`, `401`, `403`.

---

## 5. Categorías

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/categorias` | Público |
| GET | `/categorias/:id` | Público |
| POST | `/categorias` | Administrador |
| PUT | `/categorias/:id` | Administrador |
| DELETE | `/categorias/:id` | Administrador |

- `GET /categorias` → `200 { ok, data: [ { id, nombre, descripcion, creado_en } ] }`.
- `GET /categorias/:id` → `200 { ok, data: Categoria }`; `400` si el ID no es válido; `404` si no existe.
- `POST` y `PUT` reciben `{ "nombre": "Deportes", "descripcion": "…" }`: `nombre` obligatorio (1 a 60 caracteres), `descripcion` opcional (hasta 255). `POST` → `201 { ok, data }`; `PUT` → `200 { ok, data }`. Un nombre repetido da `409`.
- `DELETE` → `204`. Si la categoría todavía tiene noticias responde `409` («El registro está relacionado con otros datos»).

La interfaz del administrador solo usa crear y eliminar; el `PUT` existe en el servidor.

---

## 6. Widgets de API externa (proxy)

El servidor consulta los servicios externos; la interfaz nunca los llama directamente. Los resultados se guardan en memoria (clima 10 minutos, tipo de cambio 1 hora) y, si el proveedor falla, se sirve el último dato guardado.

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/widgets/clima` | Público | Clima actual (Open-Meteo) |
| GET | `/widgets/tipo-cambio` | Público | Colones por dólar y por euro (ExchangeRate-API) |
| GET | `/widgets/buscar-ubicacion?q=texto` | Administrador | Coordenadas de un lugar (Nominatim) |

- `/widgets/clima` → `200 { ok, data: { ubicacion, temperatura, sensacion, humedad, descripcion, icono, actualizado } }` (temperaturas en °C, humedad en %).
- `/widgets/tipo-cambio` → `200 { ok, data: { usd, eur, actualizado, fuente, fuente_url } }`.
- `/widgets/buscar-ubicacion` → parámetro `q` de 3 a 120 caracteres; `200 { ok, data: { latitud, longitud, nombre } }`. Errores: `400` (q inválido), `401`, `403`, `404` («No se encontró esa ubicación. Intente con otro nombre.»).
- En los tres: `502` si el servicio externo no responde o responde algo inválido.

---

## 7. Paquetes de pauta

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/paquetes` | Público |

`200 { ok, data: { paquetes: [ { id, nombre, descripcion, precio, duracion_dias, activo } ] } }`. Solo paquetes activos, del más barato al más caro. Paquetes de ejemplo: Semanal ($15, 7 días), Mensual ($50, 30 días) y Publirreportaje ($80, 15 días).

## 8. Publicaciones publicitarias

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| GET | `/publicaciones/aprobadas` | Público | Publicidad aprobada y vigente hoy |
| POST | `/publicaciones` | Publicitario | Crea una publicación (nace en `pendiente_pago`) |
| GET | `/publicaciones/mias` | Publicitario | Publicaciones del usuario con sesión |
| GET | `/admin/publicaciones` | Administrador | Bandeja: todo lo ya pagado |
| PATCH | `/admin/publicaciones/:id/revision` | Administrador | Aprueba o rechaza |

`Publicacion`:

```json
{
  "id": 3,
  "paquete_id": 2,
  "paquete_nombre": "Mensual",
  "tipo": "anuncio_producto",
  "titulo": "Café de altura",
  "contenido": "Café 100 % arábica…",
  "imagen_url": "https://…/cafe.jpg",
  "enlace_url": "https://micafe.cr",
  "estado": "pendiente_revision",
  "motivo_rechazo": null,
  "fecha_inicio": null,
  "fecha_fin": null,
  "creado_en": "2026-11-25T18:00:00.000Z"
}
```

La bandeja del administrador agrega `anunciante_nombre`, `anunciante_correo` y `paquete_duracion_dias`.

### POST `/publicaciones`

| Campo | Obligatorio | Regla |
|---|---|---|
| `paquete_id` | Sí | Número entero positivo de un paquete activo |
| `tipo` | Sí | `ficha_negocio`, `anuncio_producto` o `publirreportaje` |
| `titulo` | Sí | De 3 a 200 caracteres |
| `contenido` | Sí | Mínimo 20 caracteres |
| `imagen_url` | No | Dirección web de la imagen, hasta 500 caracteres |
| `enlace_url` | No | Dirección del sitio del anunciante, hasta 500 caracteres |

`201 { ok, data: { publicacion } }`. Errores: `400` (datos inválidos o paquete inexistente o inactivo), `401`, `403`.

### GET `/publicaciones/mias` y GET `/publicaciones/aprobadas`

`200 { ok, data: { publicaciones: [ Publicacion ] } }`. `mias` va de la más reciente a la más antigua. `aprobadas` solo incluye las aprobadas cuya `fecha_inicio` ≤ hoy ≤ `fecha_fin`, ordenadas por `fecha_fin`.

### GET `/admin/publicaciones`

`200 { ok, data: { publicaciones: [ PublicacionAdmin ] } }`: todas menos las `pendiente_pago`, de la más reciente a la más antigua.

### PATCH `/admin/publicaciones/:id/revision`

Aprobar: `{ "resultado": "aprobada" }`. Rechazar: `{ "resultado": "rechazada", "motivo": "La imagen no es apta" }` (el motivo es obligatorio al rechazar, de 5 a 255 caracteres).

Al aprobar, el servidor fija `fecha_inicio` en la fecha de hoy y `fecha_fin` según los días del paquete (incluyendo el día de inicio).

`200 { ok, data: { publicacion } }`. Errores: `400`, `401`, `403`, `404` (no existe) y `409` («Esta publicación ya fue revisada»).

## 9. Pagos

| Método | Ruta | Acceso |
|---|---|---|
| POST | `/pagos` | Publicitario |

Cuerpo: `{ "publicacion_id": 3 }`. El monto se toma del paquete en la base de datos: el cliente no lo envía.

Todo ocurre en **una transacción**: se bloquea la publicación, se comprueba que sea del usuario y esté en `pendiente_pago`, se registra el pago y la publicación pasa a `pendiente_revision`. Si algún paso falla se deshace todo.

`201 { ok, data: { pago: { id, publicacion_id, monto, metodo, estado, referencia_transaccion, creado_en } } }`, con `monto: "50.00"`, `metodo: "tarjeta"`, `estado: "completado"` y `referencia_transaccion` del estilo `SIM-ABC123`. Errores: `400`, `401`, `403` (la publicación no es del usuario), `404` (no existe), `409` («La publicación ya fue pagada o no está pendiente de pago»).

La pasarela es **simulada**: no se cobra dinero real. El número de tarjeta nunca llega al servidor; la tarjeta de prueba `4000 0000 0000 0002` se rechaza en el navegador y `4242 4242 4242 4242` se aprueba.

---

## 10. Observaciones detectadas al documentar

Estas diferencias entre lo que pide el proyecto y lo que hace el código conviene corregirlas antes de la entrega; cuando se corrijan, se actualiza este documento.

1. **`GET /noticias?busqueda=…` sin `categoriaId`:** el modelo agrega el filtro con `AND` sin un `WHERE` previo, por lo que el texto buscado queda dentro del `LEFT JOIN` de palabras clave y **no filtra**: devuelve todas las noticias. El filtro solo funciona si se envía también `categoriaId`. Además, la búsqueda no incluye las palabras clave, aunque el README y el manual lo indican.
2. **`PUT` y `DELETE /noticias/:id`:** el código permite también el rol `publicitario`. El enunciado y la división de tareas piden que el CRUD de noticias sea solo del administrador.
3. **Formato de respuestas:** las formas del cuerpo varían entre módulos (sección 1). Es funcional, pero un contrato único `{ ok, data }` sería más fácil de consumir.

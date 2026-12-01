# Manual de usuario — GlobalNews

Guía paso a paso del uso del sitio según el rol de cada cuenta. Para instalar y ejecutar el proyecto, vea el [README.md](README.md).

**Usuarios de prueba** (creados con `npm run db:reset` en `server/`, contraseña todos: `GlobalNews2026!`):

| Correo | Rol |
|---|---|
| `admin@globalnews.com` | Administrador |
| `cliente@globalnews.com` | Cliente |
| `publicidad@globalnews.com` | Cliente publicitario |

Sitio: **http://localhost:5173** (con la API corriendo en http://localhost:3001).

## 1. Común a todos los roles

### Iniciar sesión
1. Abra el sitio y pulse **Acceso usuarios** (en el menú o en el pie de página).
2. Escriba su correo y contraseña y pulse **Iniciar sesión**.
3. La sesión dura 8 horas; puede cerrarla desde **Perfil → Cerrar sesión**.

### Crear una cuenta
1. En **Crear cuenta**, complete nombre, correo y contraseña (mínimo 8 caracteres, con letras y números).
2. Elija rol (**Cliente** o **Cliente publicitario**) y plan de suscripción.
3. Al registrarse inicia sesión automáticamente. *El rol Administrador no puede crearse desde el formulario.*

### Perfil
En **Perfil** (menú superior) puede ver sus datos y su plan, y actualizar su nombre, correo y contraseña. Los cambios se guardan al pulsar **Guardar cambios**.

### Widgets de ayuda
En el Inicio, la columna izquierda muestra siempre:
- **Tipo de cambio**: colones por dólar y por euro (ExchangeRate-API, valor referencial con hora de actualización).
- **Clima**: temperatura, sensación, humedad y estado del cielo de la ubicación configurada (por defecto Alajuela, Costa Rica; Open-Meteo).

## 2. Cliente

Menú: **Inicio · Perfil**.

### Consultar noticias
1. Entre al **Inicio**: verá las noticias en la columna central.
2. **Buscar**: escriba texto en el buscador y pulse **Buscar** (busca en título, contenido y palabras clave).
3. **Filtrar por categoría**: use la lista desplegable de categorías ("Todas las categorías" para quitar el filtro).
4. Pulse **Ver** en una noticia (o sobre la imagen) para abrir el detalle completo. Si la noticia tiene ubicación registrada, el detalle muestra un **mapa de OpenStreetMap** con el lugar.

> El cliente solo puede leer noticias: no ve botones de editar ni eliminar.

## 3. Cliente publicitario

Menú: **Inicio · Publicaciones · Perfil**. Además de leer noticias, contrata pauta en 3 pasos:

### Paso 1 — Elegir paquete
1. Vaya a **Publicaciones** y pulse **Nueva publicación** (o **Paquetes de pauta** en el pie de página).
2. Verá los paquetes activos con precio y duración (por ejemplo *Semanal*, *Mensual*, *Publirreportaje*). Pulse **Elegir** en el que quiera.

### Paso 2 — Escribir el contenido
1. Elija el **tipo de publicación**: Ficha de negocio, Anuncio de producto o Publirreportaje.
2. Escriba título y contenido (mínimo 20 caracteres). Opcional: dirección de una **imagen** y **enlace** a su sitio (deben empezar con `http://` o `https://`; la imagen se muestra en vista previa).
3. Pulse **Continuar al pago**.

### Paso 3 — Pagar (pasarela simulada)
> **Modo de prueba:** no se cobra dinero real y el número de tarjeta **nunca se envía ni se guarda en el servidor**. No use una tarjeta real.

1. Revise el resumen (paquete, título y total).
2. Complete los datos de la tarjeta. Use:
   - `4242 4242 4242 4242` → pago **aprobado**.
   - `4000 0000 0000 0002` → pago **rechazado** (puede reintentar con otra tarjeta).
   - Cualquier fecha futura y CVV de 3-4 dígitos.
3. Al aprobarse verá "¡Pago recibido!" con la referencia de la transacción. La publicación queda **Pendiente de revisión**.

### Seguir el estado de sus publicaciones
En **Publicaciones** filtre por estado:
- **Pendiente de pago**: creó la publicación pero no pagó (por ejemplo, cerró la página de pago). Pulse **Pagar ahora** para reanudar el pago.
- **En revisión**: ya pagó; espera la decisión del administrador.
- **Aprobada**: muestra las fechas en que aparece en el sitio (desde el día de la aprobación, por la duración del paquete). También aparece en la columna **Publicidad** del Inicio de todos los usuarios.
- **Rechazada**: muestra el **motivo del rechazo** indicado por el administrador.

## 4. Administrador

Menú: **Inicio · Categorías · Publicaciones · Perfil**.

### Gestionar noticias (desde el **Inicio**)
- **Nueva Noticia**: título, contenido, categoría, palabras clave separadas por comas, imagen (archivo subido desde su computadora o una dirección externa) y **ubicación opcional**: escriba un lugar y pulse **Buscar coordenadas de la ubicación** (usa OpenStreetMap/Nominatim) para completar latitud y longitud automáticamente; la noticia mostrará un mapa en su detalle.
- **Editar** y **Eliminar** aparecen en cada tarjeta de noticia. Al eliminar, la página lo confirma antes de borrar.

### Gestionar categorías (**Admin → Categorías**)
- Cree categorías con nombre y descripción, edítelas o elimínelas.
- **No se puede eliminar una categoría que todavía tiene noticias**: el sitio muestra un aviso y debe mover o eliminar esas noticias primero.

### Revisar publicidad (**Admin → Publicaciones**)
Bandeja con las publicaciones **ya pagadas** por los publicitarios:
1. Filtre por **Pendientes**, **Aprobadas** o **Rechazadas**.
2. Cada tarjeta muestra el contenido del anuncio, el paquete y los datos del anunciante (nombre y correo).
3. Pulse **Aprobar**: la publicación empieza a mostrarse ese día en la columna Publicidad del Inicio, durante los días que dure su paquete.
4. Pulse **Rechazar** y escriba un **motivo** (obligatorio, mínimo 5 caracteres): el publicitario lo verá en su bandeja.
5. Una publicación ya revisada no puede volver a revisarse: el sitio avisa si intenta hacerlo.

### Columna de Publicidad en el Inicio
La columna derecha del Inicio (clientes, publicitarios y administradores) muestra únicamente la publicidad **aprobada y dentro de sus fechas de vigencia**. Si no hay ninguna, aparece "Sin publicidad activa".

## 5. Mensajes frecuentes

| Mensaje | Qué significa |
|---|---|
| "Debe iniciar sesión para continuar" | Su sesión expiró o entró a una ruta protegida sin sesión: vuelva a iniciar sesión |
| "No tiene permisos para acceder" (página *Sin permiso*) | Su rol no puede usar esa sección (por ejemplo, un cliente intentando abrir el panel de administración) |
| "No se pudo conectar con el servidor…" | La API no está corriendo: inicie `npm run dev` en `server/` |
| "La publicación ya fue pagada o no está pendiente de pago" | Alguien (o usted mismo) ya pagó esa publicación |
| "Esta publicación ya fue revisada" | El administrador ya aprobó o rechazó esa publicación |
| "No se encontró esa ubicación…" | Nominatim no reconoció el texto de "Buscar coordenadas": escriba el lugar completo (por ejemplo `Poás, Alajuela, Costa Rica`) |

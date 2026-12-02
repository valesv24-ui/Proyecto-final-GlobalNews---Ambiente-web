# Pruebas integrales — GlobalNews

Lista de pruebas de punta a punta para los tres perfiles (tarea compartida C6). Cada caso indica qué hacer, qué debe pasar y el resultado.

## Cómo usarla

1. Con la base de datos creada (`npm run db:reset` en `server/`), arranque la API (`npm run dev` en `server/`) y la interfaz (`npm run dev` en `client/`). Entre a `http://localhost:5173`.
2. Ejecute cada caso en orden, con la cuenta indicada. Los usuarios de prueba y su contraseña (`GlobalNews2026!`) están en el README.
3. Cambie la columna **Resultado** y anote en **Evidencia / nota** la captura, el mensaje que vio o el error. Si un caso falla, descríbalo en una incidencia o avise a la persona dueña del módulo.

**Leyenda:** ✅ Pasó · ❌ Falló · ⬜ Sin ejecutar

> Los resultados ✅ de esta versión salen de las capturas de pantalla de la carpeta `docs/capturas` (se ve el estado esperado en pantalla). Los ❌ se comprobaron: el C4 con una consulta SQL sobre la consulta real del servidor, y S4/S5 por lectura del código de la ruta. Todo lo demás está sin ejecutar y debe probarlo el equipo.

## Resumen

| Total | ✅ Pasó | ❌ Falló | ⬜ Sin ejecutar |
|---|---|---|---|
| 69 | 22 | 4 | 43 |

## Pruebas fallidas pendientes de corregir

| Caso | Problema | Dueño |
|---|---|---|
| C4 | La búsqueda por texto no filtra si no se elige una categoría | Raquel (noticias) |
| C5 | La búsqueda no incluye las palabras clave | Raquel (noticias) |
| S4, S5 | Un Anunciante puede editar y eliminar noticias | Raquel (noticias) |

## 1. Acceso y cuentas (todos los roles)

| ID | Caso | Pasos | Resultado esperado | Resultado | Evidencia / nota |
|---|---|---|---|---|---|
| A1 | Registro de un Lector | Registrarse → nombre, correo, contraseña válida y confirmación → Tipo de cuenta «Lector» → plan Básico → Registrarse | Se crea la cuenta e inicia sesión automáticamente; la barra muestra «Cerrar sesión» | ⬜ Sin ejecutar | Captura 00c (solo el formulario) |
| A2 | Registro de un Anunciante | Igual que A1 con Tipo de cuenta «Anunciante (publicitario)» y plan Premium | Se crea la cuenta; el menú muestra Publicaciones | ⬜ Sin ejecutar |  |
| A3 | Contraseña débil | Registrarse con una contraseña sin mayúscula o sin número | Mensaje «Debe contener al menos una letra mayúscula» o «…un número»; no se crea la cuenta | ⬜ Sin ejecutar |  |
| A4 | Contraseñas distintas | Escribir una contraseña distinta en «Confirmar contraseña» | Mensaje «Las contraseñas no coinciden» | ⬜ Sin ejecutar |  |
| A5 | Correo repetido | Registrarse con un correo que ya existe | Error 409: «Ya existe una cuenta registrada con ese correo» | ⬜ Sin ejecutar |  |
| A6 | No se puede crear un Administrador | Intentar registrar con rol «administrador» (desde la API) | El rol se rechaza con 400; el formulario solo ofrece Lector y Anunciante | ⬜ Sin ejecutar |  |
| A7 | Inicio de sesión como Cliente | Iniciar sesión → cliente@globalnews.com / GlobalNews2026! → Ingresar | Entra al Inicio con «Hola, Cliente Demo» | ✅ Pasó | Captura 01 |
| A8 | Inicio de sesión como Publicitario | Iniciar sesión con publicidad@globalnews.com | Entra y el menú muestra Inicio · Publicaciones · Perfil | ✅ Pasó | Capturas 03 y 06 |
| A9 | Inicio de sesión como Administrador | Iniciar sesión con admin@globalnews.com | Entra y el menú muestra Inicio · Categorías · Publicaciones · Perfil | ✅ Pasó | Capturas 07 y 08 |
| A10 | Credenciales incorrectas | Escribir una contraseña equivocada | Mensaje «Correo o contraseña incorrectos» (401) | ⬜ Sin ejecutar |  |
| A11 | Cerrar sesión | Pulsar «Cerrar sesión» | Vuelve a la vista sin sesión; las rutas protegidas ya no abren | ⬜ Sin ejecutar |  |
| A12 | Perfil | Pulsar «Perfil» | Muestra nombre, correo, rol y plan | ✅ Pasó | Captura 11 |
| A13 | Ruta protegida sin sesión | Abrir /admin/publicaciones sin haber iniciado sesión | Redirige al inicio de sesión | ⬜ Sin ejecutar |  |

## 2. Cliente

| ID | Caso | Pasos | Resultado esperado | Resultado | Evidencia / nota |
|---|---|---|---|---|---|
| C1 | Inicio con noticias y widgets | Entrar al Inicio | Se ven las tarjetas de noticias, el recuadro «Publicidad» y los widgets de clima y tipo de cambio | ✅ Pasó | Capturas 00 y 01 |
| C2 | Widgets: tipo de cambio y clima | Mirar la columna izquierda | Colones por USD y EUR, y temperatura, sensación y humedad | ✅ Pasó | Captura 00 |
| C3 | Widget con el servicio caído | Desconectar internet o bloquear la API y recargar | El widget muestra un aviso y el resto del sitio sigue funcionando | ⬜ Sin ejecutar |  |
| C4 | Buscar por texto | Escribir una palabra del título en «Buscar noticias…» → Buscar | Solo aparecen las noticias que coinciden | ❌ Falló | Verificado con SQL: sin categoría seleccionada el filtro se ignora y se devuelven todas. Pendiente de corregir (B) |
| C5 | Buscar por palabra clave | Buscar una palabra clave de una noticia (por ejemplo «clima») | Aparece la noticia que tiene esa palabra clave | ❌ Falló | La búsqueda del servidor solo mira título y contenido; no mira las palabras clave. Pendiente (B) |
| C6 | Filtrar por categoría | Elegir una categoría en la lista | Solo se ven noticias de esa categoría | ⬜ Sin ejecutar | Captura extra-categorias-desplegable (solo la lista) |
| C7 | Quitar el filtro | Elegir «Todas las categorías» | Vuelven todas las noticias | ⬜ Sin ejecutar |  |
| C8 | Abrir el detalle | Pasar el cursor sobre una tarjeta → botón con el ojo | Se abre el detalle con título, fecha, imagen, resumen y palabras clave | ✅ Pasó | Capturas 01b y 02a |
| C9 | Mapa de la ubicación | Bajar en el detalle de una noticia con ubicación | Mapa de OpenStreetMap con el marcador | ✅ Pasó | Captura 02b |
| C10 | Cliente sin herramientas de administración | Mirar las tarjetas y el menú | No hay «Nueva Noticia», lápiz ni papelera | ⬜ Sin ejecutar |  |
| C11 | Cliente no entra al panel | Abrir /admin/publicaciones con sesión de Cliente | Página «Sin permiso» | ⬜ Sin ejecutar |  |

## 3. Cliente publicitario

| ID | Caso | Pasos | Resultado esperado | Resultado | Evidencia / nota |
|---|---|---|---|---|---|
| P1 | Ver paquetes | Publicaciones → Nueva publicación | Tres paquetes con precio y duración (Semanal $15, Mensual $50, Publirreportaje $80) | ✅ Pasó | Captura 03 |
| P2 | Formulario de contenido | Elegir un paquete | Aparece el formulario con el paquete elegido y «Cambiar paquete» | ✅ Pasó | Captura 04 |
| P3 | Nombre del primer campo según el tipo | Cambiar entre Ficha de negocio, Anuncio de producto y Publirreportaje | El primer campo dice Nombre del negocio, Nombre del producto o Título del artículo | ✅ Pasó | Tres capturas «extra-contenido-…» |
| P4 | Validación del contenido | Escribir menos de 20 caracteres de contenido → Continuar al pago | Mensaje de error; no avanza | ⬜ Sin ejecutar |  |
| P5 | Enlace no válido | Escribir «abc» en «Enlace a tu sitio» | Mensaje de dirección inválida | ⬜ Sin ejecutar |  |
| P6 | Pago rechazado | Pagar con 4000 0000 0000 0002 | Mensaje «La tarjeta fue rechazada»; la publicación sigue pendiente de pago | ✅ Pasó | Captura 05a |
| P7 | Pago aprobado | Pagar con 4242 4242 4242 4242 | «¡Pago recibido!» con la referencia; la publicación queda Pendiente de revisión | ✅ Pasó | Captura 05b |
| P8 | Recargar la página de pago | Pulsar F5 en la pantalla de pago | «No hay nada que pagar»; se reanuda desde Publicaciones → Pendientes de pago → Pagar ahora | ✅ Pasó | Captura extra-no-hay-nada-que-pagar |
| P9 | Reanudar un pago pendiente | Publicaciones → Pendientes de pago → Pagar ahora | Abre el pago de esa publicación y se completa | ⬜ Sin ejecutar |  |
| P10 | Evitar pagar dos veces | Intentar pagar una publicación que ya está en revisión | Error 409: «La publicación ya fue pagada o no está pendiente de pago» | ⬜ Sin ejecutar |  |
| P11 | Lista y filtros de Mis publicaciones | Publicaciones → filtros por estado | Cada filtro muestra sus publicaciones y su cantidad | ✅ Pasó | Capturas 06 y extra-mis-publicaciones-una-sola |
| P12 | Publicación aprobada | Ver una publicación aprobada | Muestra desde y hasta qué fecha es visible | ✅ Pasó | Captura 06b |
| P13 | Publicación rechazada | Ver una publicación rechazada | Muestra el motivo del rechazo | ✅ Pasó | Captura 06c |
| P14 | Ver solo las propias | Entrar con otro anunciante | No ve las publicaciones del primero | ⬜ Sin ejecutar |  |
| P15 | El anunciante no entra a la revisión | Abrir /admin/publicaciones con sesión de Anunciante | Página «Sin permiso» | ⬜ Sin ejecutar |  |

## 4. Administrador

| ID | Caso | Pasos | Resultado esperado | Resultado | Evidencia / nota |
|---|---|---|---|---|---|
| D1 | Bandeja de revisión | Publicaciones | Pestañas Pendientes, Aprobadas y Rechazadas con su cantidad; cada tarjeta muestra anunciante y contenido | ✅ Pasó | Capturas 07 y extra-tarjeta-soda-pendiente-revision |
| D2 | Aprobar | Pulsar «Aprobar» | Aviso verde; pasa a Aprobadas con su periodo de vigencia | ✅ Pasó | Captura 07c |
| D3 | Rechazar con motivo | Pulsar «Rechazar» → escribir el motivo → Confirmar rechazo | Pasa a Rechazadas; el anunciante ve el motivo | ✅ Pasó | Capturas 07b y 06c |
| D4 | Rechazar sin motivo | Pulsar «Rechazar» y confirmar sin escribir nada | No se puede confirmar sin el motivo | ⬜ Sin ejecutar |  |
| D5 | Revisar dos veces | Intentar revisar una publicación ya revisada (desde la API) | Error 409: «Esta publicación ya fue revisada» | ⬜ Sin ejecutar |  |
| D6 | Anuncio aprobado visible en el Inicio | Aprobar y abrir el Inicio con cualquier usuario | Aparece en el recuadro «Publicidad» mientras esté vigente | ✅ Pasó | Captura 10 |
| D7 | Anuncio rechazado o pendiente no visible | Abrir el Inicio | No aparece en «Publicidad» | ⬜ Sin ejecutar |  |
| D8 | Sin anuncios vigentes | Inicio sin publicidad aprobada | Texto «Sin publicidad activa» | ⬜ Sin ejecutar |  |
| D9 | Crear categoría | Categorías → Nueva Categoría → nombre y descripción | Aparece en la lista y en el filtro del Inicio | ⬜ Sin ejecutar | Captura 09b (solo la lista) |
| D10 | Eliminar categoría sin noticias | Categorías → Eliminar | La categoría desaparece | ⬜ Sin ejecutar |  |
| D11 | Eliminar categoría con noticias | Eliminar una categoría que tiene noticias | Aviso de conflicto (409); no se borra | ⬜ Sin ejecutar |  |
| D12 | Buscar coordenadas de la ubicación | Nueva Noticia → escribir un lugar → «Buscar coordenadas» | Muestra «Ubicación encontrada» y completa latitud y longitud | ✅ Pasó | Captura 09 |
| D13 | Crear noticia | Nueva Noticia → completar título, resumen, contenido, imagen, categoría, autor y palabras clave → Crear Noticia | La noticia aparece en el Inicio con su imagen | ⬜ Sin ejecutar | Capturas 08 y 09 (formulario) |
| D14 | Crear noticia con datos inválidos | Dejar el título vacío o contenido de menos de 10 caracteres | Mensaje de error; no se crea | ⬜ Sin ejecutar |  |
| D15 | Imagen no válida | Subir un archivo que no sea imagen o de más de 5 MB | Se rechaza | ⬜ Sin ejecutar |  |
| D16 | Editar noticia | Lápiz → cambiar el título → guardar | El título cambia en las tarjetas | ⬜ Sin ejecutar |  |
| D17 | Eliminar noticia | Papelera → confirmar | La noticia desaparece | ⬜ Sin ejecutar |  |
| D18 | Fondo de los modales | Abrir «Nueva Noticia» y «Nueva Categoría» | Fondo gris translúcido y no negro | ⬜ Sin ejecutar | Corregido con el parche de estilos; confirmar a simple vista |

## 5. Seguridad y errores de la API

Se prueban con Postman, Thunder Client o `curl` contra `http://localhost:3001/api`.

| ID | Caso | Pasos | Resultado esperado | Resultado | Evidencia / nota |
|---|---|---|---|---|---|
| S1 | Sin token | GET /auth/perfil sin la cabecera Authorization | 401 con el mensaje «Debe iniciar sesión para continuar» | ⬜ Sin ejecutar |  |
| S2 | Token inválido o vencido | Enviar un token alterado | 401 | ⬜ Sin ejecutar |  |
| S3 | Rol sin permiso | POST /categorias con el token de un Cliente | 403 | ⬜ Sin ejecutar |  |
| S4 | Un publicitario no edita noticias | PUT /noticias/1 con el token de un Anunciante | 403 (lo que pide el enunciado) | ❌ Falló | Por lectura del código: la ruta permite el rol «publicitario». Confirmar con Postman. Pendiente (B) |
| S5 | Un publicitario no elimina noticias | DELETE /noticias/1 con el token de un Anunciante | 403 | ❌ Falló | Igual que S4 |
| S6 | Pago de una publicación ajena | POST /pagos con el id de una publicación de otro usuario | 403 | ⬜ Sin ejecutar |  |
| S7 | Datos inválidos | POST /auth/registro con cuerpo vacío | 400 con `detalles` campo por campo | ⬜ Sin ejecutar |  |
| S8 | JSON mal formado | Enviar un cuerpo JSON roto | 400 «El cuerpo de la solicitud no es un JSON válido» | ⬜ Sin ejecutar |  |
| S9 | Ruta inexistente | GET /api/xyz | 404 «La ruta GET /api/xyz no existe» | ⬜ Sin ejecutar |  |
| S10 | ID inválido | GET /noticias/abc | 400 «ID inválido» | ⬜ Sin ejecutar |  |
| S11 | El servidor no se cae | Provocar varios errores seguidos | Todos responden con el formato `{ ok: false, error }` y el servidor sigue vivo | ⬜ Sin ejecutar |  |
| S12 | Contraseñas cifradas | Revisar la tabla `usuarios` | La columna `contrasena_hash` guarda un hash de bcrypt, no la contraseña | ⬜ Sin ejecutar |  |

## Registro de ejecución

| Fecha | Persona | Casos ejecutados | Observaciones |
|---|---|---|---|
| | | | |

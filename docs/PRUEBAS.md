# Pruebas integrales — GlobalNews

Lista de pruebas de punta a punta para los tres perfiles (tarea compartida C6). Cada caso indica qué hacer, qué debe pasar y el resultado.

## Cómo usarla

1. Con la base de datos creada (`npm run db:reset` en `server/`), arranque la API (`npm run dev` en `server/`) y la interfaz (`npm run dev` en `client/`). Entre a `http://localhost:5173`.
2. Ejecute cada caso en orden, con la cuenta indicada. Los usuarios de prueba y su contraseña (`GlobalNews2026!`) están en el README.
3. Cambie la columna **Resultado** y anote en **Evidencia / nota** la captura, el mensaje que vio o el error. Si un caso falla, descríbalo en una incidencia o avise a la persona dueña del módulo.

**Leyenda:** ✅ Pasó · ❌ Falló · ⬜ Sin ejecutar

> Esta versión incorpora la ejecución del 2 dic 2026: los ✅ y ❌ nuevos salen de capturas de pantalla o de la salida de la API en PowerShell, guardadas en `docs/capturas/pruebas/` con el ID del caso como nombre. Los ✅ de las primeras versiones siguen apoyados en las capturas de `docs/capturas`. Los cuatro ❌ (C4, C5, S4 y S5) quedaron comprobados con evidencia. Solo C3 queda sin ejecutar.

## Resumen

| Total | ✅ Pasó | ❌ Falló | ⬜ Sin ejecutar |
|---|---|---|---|
| 69 | 64 | 4 | 1 |

## Pruebas fallidas pendientes de corregir

| Caso | Problema | Dueño |
|---|---|---|
| C4 | La búsqueda por texto no filtra si no se elige una categoría: el WHERE de `noticiaModel.listar` solo se arma con `categoriaId` | Raquel (noticias) |
| C5 | La búsqueda no incluye las palabras clave (solo mira título y contenido) | Raquel (noticias) |
| S4, S5 | Un Anunciante puede editar y eliminar noticias (PUT devolvió 400 de validación y DELETE devolvió 204, en lugar de 403) | Raquel (noticias) |

## Observaciones de la ejecución (casos que pasaron, pero con detalles)

| Caso | Observación |
|---|---|
| C6, D13 | La etiqueta de las tarjetas de noticias muestra siempre «General», aunque la API devuelve la categoría correcta (Deportes, Economía, Nacionales, Tecnología). El filtro por categoría sí funciona. |
| D14, D15 | Los errores de guardado muestran la misma alerta «Error al guardar la noticia»; no indica si falla el contenido, el tipo de archivo o el tamaño. |
| D4 | El botón «Confirmar rechazo» no se desactiva; el formulario muestra el error y no deja rechazar sin motivo. |
| D8 | Se evitó `npm run db:reset` para no borrar los datos de prueba: se cambió temporalmente el estado de la única publicación aprobada (id 4). |
| A1 | En el registro de un Lector apareció «Seleccione un plan de suscripción» con el plan Básico ya seleccionado. Podría ser un error anterior que no se borra al elegir el plan; no se confirmó. |
| C3 | No ejecutado: requiere desconectar internet y reiniciar el servidor. |

## 1. Acceso y cuentas (todos los roles)

| ID | Caso | Pasos | Resultado esperado | Resultado | Evidencia / nota |
|---|---|---|---|---|---|
| A1 | Registro de un Lector | Registrarse → nombre, correo, contraseña válida y confirmación → Tipo de cuenta «Lector» → plan Básico → Registrarse | Se crea la cuenta e inicia sesión automáticamente; la barra muestra «Cerrar sesión» | ✅ Pasó | A1-registro-lector.png |
| A2 | Registro de un Anunciante | Igual que A1 con Tipo de cuenta «Anunciante (publicitario)» y plan Premium | Se crea la cuenta; el menú muestra Publicaciones | ✅ Pasó | A2-registro-anunciante.png |
| A3 | Contraseña débil | Registrarse con una contraseña sin mayúscula o sin número | Mensaje «Debe contener al menos una letra mayúscula» o «…un número»; no se crea la cuenta | ✅ Pasó | A3-clave-sin-mayuscula.png y A3-clave-sin-numero.png |
| A4 | Contraseñas distintas | Escribir una contraseña distinta en «Confirmar contraseña» | Mensaje «Las contraseñas no coinciden» | ✅ Pasó | A4-contrasenas-no-coinciden.png |
| A5 | Correo repetido | Registrarse con un correo que ya existe | Error 409: «Ya existe una cuenta registrada con ese correo» | ✅ Pasó | A5-correo-repetido.png |
| A6 | No se puede crear un Administrador | Intentar registrar con rol «administrador» (desde la API) | El rol se rechaza con 400; el formulario solo ofrece Lector y Anunciante | ✅ Pasó | A6-registro-admin.txt (salida de PowerShell: HTTP 400, «El rol debe ser cliente o publicitario») |
| A7 | Inicio de sesión como Cliente | Iniciar sesión → cliente@globalnews.com / GlobalNews2026! → Ingresar | Entra al Inicio con «Hola, Cliente Demo» | ✅ Pasó | Captura 01 |
| A8 | Inicio de sesión como Publicitario | Iniciar sesión con publicidad@globalnews.com | Entra y el menú muestra Inicio · Publicaciones · Perfil | ✅ Pasó | Capturas 03 y 06 |
| A9 | Inicio de sesión como Administrador | Iniciar sesión con admin@globalnews.com | Entra y el menú muestra Inicio · Categorías · Publicaciones · Perfil | ✅ Pasó | Capturas 07 y 08 |
| A10 | Credenciales incorrectas | Escribir una contraseña equivocada | Mensaje «Correo o contraseña incorrectos» (401) | ✅ Pasó | A10-login-incorrecto.png |
| A11 | Cerrar sesión | Pulsar «Cerrar sesión» | Vuelve a la vista sin sesión; las rutas protegidas ya no abren | ✅ Pasó | A11-cerrar-sesion.png |
| A12 | Perfil | Pulsar «Perfil» | Muestra nombre, correo, rol y plan | ✅ Pasó | Captura 11 |
| A13 | Ruta protegida sin sesión | Abrir /admin/publicaciones sin haber iniciado sesión | Redirige al inicio de sesión | ✅ Pasó | A13-ruta-protegida.png (redirige a /login) |

## 2. Cliente

| ID | Caso | Pasos | Resultado esperado | Resultado | Evidencia / nota |
|---|---|---|---|---|---|
| C1 | Inicio con noticias y widgets | Entrar al Inicio | Se ven las tarjetas de noticias, el recuadro «Publicidad» y los widgets de clima y tipo de cambio | ✅ Pasó | Capturas 00 y 01 |
| C2 | Widgets: tipo de cambio y clima | Mirar la columna izquierda | Colones por USD y EUR, y temperatura, sensación y humedad | ✅ Pasó | Captura 00 |
| C3 | Widget con el servicio caído | Desconectar internet o bloquear la API y recargar | El widget muestra un aviso y el resto del sitio sigue funcionando | ⬜ Sin ejecutar | No ejecutado |
| C4 | Buscar por texto | Escribir una palabra del título en «Buscar noticias…» → Buscar | Solo aparecen las noticias que coinciden | ❌ Falló | C4-buscar-sin-categoria.png, C4-buscar-zzzzzz.png y C4-api-busqueda.png. Sin categoría seleccionada se devuelven todas las noticias (GET /noticias?busqueda=zzzzzz → 200 con las 4). Con categoría sí filtra (C4-api-busqueda-con-categoria.png). Causa: en `noticiaModel.listar` el WHERE solo se arma con `categoriaId`. Corrección preparada, pendiente de PR (B) |
| C5 | Buscar por palabra clave | Buscar una palabra clave de una noticia (por ejemplo «clima») | Aparece la noticia que tiene esa palabra clave | ❌ Falló | C5-buscar-palabra-clave.png y C5-palabras-clave-guardadas.png. La palabra clave `qaclave` quedó guardada, pero al buscarla salen todas las noticias; además la búsqueda no consulta las palabras clave. Corrección preparada, pendiente de PR (B) |
| C6 | Filtrar por categoría | Elegir una categoría en la lista | Solo se ven noticias de esa categoría | ✅ Pasó | C6-filtro-categoria.png y C6-filtro-tecnologia.png. El filtro funciona; la etiqueta de la tarjeta dice siempre «General» (ver Observaciones) |
| C7 | Quitar el filtro | Elegir «Todas las categorías» | Vuelven todas las noticias | ✅ Pasó | C7-todas-categorias.png |
| C8 | Abrir el detalle | Pasar el cursor sobre una tarjeta → botón con el ojo | Se abre el detalle con título, fecha, imagen, resumen y palabras clave | ✅ Pasó | Capturas 01b y 02a |
| C9 | Mapa de la ubicación | Bajar en el detalle de una noticia con ubicación | Mapa de OpenStreetMap con el marcador | ✅ Pasó | Captura 02b |
| C10 | Cliente sin herramientas de administración | Mirar las tarjetas y el menú | No hay «Nueva Noticia», lápiz ni papelera | ✅ Pasó | C10-cliente-sin-edicion.png |
| C11 | Cliente no entra al panel | Abrir /admin/publicaciones con sesión de Cliente | Página «Sin permiso» | ✅ Pasó | C11-sin-permiso.png (URL /sin-permiso) |

## 3. Cliente publicitario

| ID | Caso | Pasos | Resultado esperado | Resultado | Evidencia / nota |
|---|---|---|---|---|---|
| P1 | Ver paquetes | Publicaciones → Nueva publicación | Tres paquetes con precio y duración (Semanal $15, Mensual $50, Publirreportaje $80) | ✅ Pasó | Captura 03 |
| P2 | Formulario de contenido | Elegir un paquete | Aparece el formulario con el paquete elegido y «Cambiar paquete» | ✅ Pasó | Captura 04 |
| P3 | Nombre del primer campo según el tipo | Cambiar entre Ficha de negocio, Anuncio de producto y Publirreportaje | El primer campo dice Nombre del negocio, Nombre del producto o Título del artículo | ✅ Pasó | Tres capturas «extra-contenido-…» |
| P4 | Validación del contenido | Escribir menos de 20 caracteres de contenido → Continuar al pago | Mensaje de error; no avanza | ✅ Pasó | P4-contenido-corto.png («Escribe al menos 20 caracteres») |
| P5 | Enlace no válido | Escribir «abc» en «Enlace a tu sitio» | Mensaje de dirección inválida | ✅ Pasó | P5-enlace-invalido.png («Ingresa una dirección válida que empiece con http:// o https://») |
| P6 | Pago rechazado | Pagar con 4000 0000 0000 0002 | Mensaje «La tarjeta fue rechazada»; la publicación sigue pendiente de pago | ✅ Pasó | Captura 05a |
| P7 | Pago aprobado | Pagar con 4242 4242 4242 4242 | «¡Pago recibido!» con la referencia; la publicación queda Pendiente de revisión | ✅ Pasó | Captura 05b |
| P8 | Recargar la página de pago | Pulsar F5 en la pantalla de pago | «No hay nada que pagar»; se reanuda desde Publicaciones → Pendientes de pago → Pagar ahora | ✅ Pasó | Captura extra-no-hay-nada-que-pagar |
| P9 | Reanudar un pago pendiente | Publicaciones → Pendientes de pago → Pagar ahora | Abre el pago de esa publicación y se completa | ✅ Pasó | P9-pendiente-de-pago.png y P9-pago-recibido.png |
| P10 | Evitar pagar dos veces | Intentar pagar una publicación que ya está en revisión | Error 409: «La publicación ya fue pagada o no está pendiente de pago» | ✅ Pasó | P10-doble-pago.png (HTTP 409) |
| P11 | Lista y filtros de Mis publicaciones | Publicaciones → filtros por estado | Cada filtro muestra sus publicaciones y su cantidad | ✅ Pasó | Capturas 06 y extra-mis-publicaciones-una-sola |
| P12 | Publicación aprobada | Ver una publicación aprobada | Muestra desde y hasta qué fecha es visible | ✅ Pasó | Captura 06b |
| P13 | Publicación rechazada | Ver una publicación rechazada | Muestra el motivo del rechazo | ✅ Pasó | Captura 06c |
| P14 | Ver solo las propias | Entrar con otro anunciante | No ve las publicaciones del primero | ✅ Pasó | P14-lista-vacia.png |
| P15 | El anunciante no entra a la revisión | Abrir /admin/publicaciones con sesión de Anunciante | Página «Sin permiso» | ✅ Pasó | P15-sin-permiso.png |

## 4. Administrador

| ID | Caso | Pasos | Resultado esperado | Resultado | Evidencia / nota |
|---|---|---|---|---|---|
| D1 | Bandeja de revisión | Publicaciones | Pestañas Pendientes, Aprobadas y Rechazadas con su cantidad; cada tarjeta muestra anunciante y contenido | ✅ Pasó | Capturas 07 y extra-tarjeta-soda-pendiente-revision |
| D2 | Aprobar | Pulsar «Aprobar» | Aviso verde; pasa a Aprobadas con su periodo de vigencia | ✅ Pasó | Captura 07c |
| D3 | Rechazar con motivo | Pulsar «Rechazar» → escribir el motivo → Confirmar rechazo | Pasa a Rechazadas; el anunciante ve el motivo | ✅ Pasó | Capturas 07b y 06c |
| D4 | Rechazar sin motivo | Pulsar «Rechazar» y confirmar sin escribir nada | No se puede confirmar sin el motivo | ✅ Pasó | D4-rechazo-sin-motivo.png («Explica al anunciante por qué se rechaza»; el botón no se desactiva, pero no deja rechazar) |
| D5 | Revisar dos veces | Intentar revisar una publicación ya revisada (desde la API) | Error 409: «Esta publicación ya fue revisada» | ✅ Pasó | D5-ya-revisada.png (HTTP 409) |
| D6 | Anuncio aprobado visible en el Inicio | Aprobar y abrir el Inicio con cualquier usuario | Aparece en el recuadro «Publicidad» mientras esté vigente | ✅ Pasó | Captura 10 |
| D7 | Anuncio rechazado o pendiente no visible | Abrir el Inicio | No aparece en «Publicidad» | ✅ Pasó | D7-publicidad-solo-aprobada.png |
| D8 | Sin anuncios vigentes | Inicio sin publicidad aprobada | Texto «Sin publicidad activa» | ✅ Pasó | D8-sin-publicidad.png, D8-consulta-previa.png y D8-ocultar-anuncio.png. Variante: sin `npm run db:reset`, la única publicación aprobada (id 4) se pasó a `pendiente_revision` y se vuelve a `aprobada` al terminar |
| D9 | Crear categoría | Categorías → Nueva Categoría → nombre y descripción | Aparece en la lista y en el filtro del Inicio | ✅ Pasó | D9-categoria-creada.png y D9-filtro-con-categoria.png |
| D10 | Eliminar categoría sin noticias | Categorías → Eliminar | La categoría desaparece | ✅ Pasó | D10-categoria-eliminada.png y D10-confirmar-eliminar.png |
| D11 | Eliminar categoría con noticias | Eliminar una categoría que tiene noticias | Aviso de conflicto (409); no se borra | ✅ Pasó | D11-categoria-con-noticias.png («No se puede eliminar la categoría porque tiene noticias asociadas») |
| D12 | Buscar coordenadas de la ubicación | Nueva Noticia → escribir un lugar → «Buscar coordenadas» | Muestra «Ubicación encontrada» y completa latitud y longitud | ✅ Pasó | Captura 09 |
| D13 | Crear noticia | Nueva Noticia → completar título, resumen, contenido, imagen, categoría, autor y palabras clave → Crear Noticia | La noticia aparece en el Inicio con su imagen | ✅ Pasó | D13-formulario.png, D13-noticia-creada.png, D13-con-imagen.png y D13-imagen-guardada.png. La imagen se sube y se guarda; la tarjeta se ve gris porque el PNG de prueba era transparente. Se creó sin autor, ubicación ni coordenadas |
| D14 | Crear noticia con datos inválidos | Dejar el título vacío o contenido de menos de 10 caracteres | Mensaje de error; no se crea | ✅ Pasó | D14-titulo-vacio.png (aviso del navegador) y D14-contenido-corto.png (alerta «Error al guardar la noticia») |
| D15 | Imagen no válida | Subir un archivo que no sea imagen o de más de 5 MB | Se rechaza | ✅ Pasó | D15-archivo-txt.png y D15-archivo-grande.png (alerta genérica «Error al guardar la noticia») |
| D16 | Editar noticia | Lápiz → cambiar el título → guardar | El título cambia en las tarjetas | ✅ Pasó | D16-antes.png, D16-formulario-edicion.png y D16-despues.png |
| D17 | Eliminar noticia | Papelera → confirmar | La noticia desaparece | ✅ Pasó | D17-confirmar-eliminar.png y D17-noticia-eliminada.png |
| D18 | Fondo de los modales | Abrir «Nueva Noticia» y «Nueva Categoría» | Fondo gris translúcido y no negro | ✅ Pasó | D18-fondo-nueva-categoria.png y D18-fondo-nueva-noticia.png (confirmado tras el parche de estilos) |

## 5. Seguridad y errores de la API

Se prueban con Postman, Thunder Client o `curl` contra `http://localhost:3001/api`.

| ID | Caso | Pasos | Resultado esperado | Resultado | Evidencia / nota |
|---|---|---|---|---|---|
| S1 | Sin token | GET /auth/perfil sin la cabecera Authorization | 401 con el mensaje «Debe iniciar sesión para continuar» | ✅ Pasó | S1-sin-token.png |
| S2 | Token inválido o vencido | Enviar un token alterado | 401 | ✅ Pasó | S2-token-falso.png («El token no es válido») |
| S3 | Rol sin permiso | POST /categorias con el token de un Cliente | 403 | ✅ Pasó | S3-cliente-categoria.png |
| S4 | Un publicitario no edita noticias | PUT /noticias/1 con el token de un Anunciante | 403 (lo que pide el enunciado) | ❌ Falló | S4-publicitario-editar-noticia.png. PUT /noticias/99999 con token de Anunciante → HTTP 400 de validación: pasó la autorización. Pendiente (B) |
| S5 | Un publicitario no elimina noticias | DELETE /noticias/1 con el token de un Anunciante | 403 | ❌ Falló | S5-publicitario-borrar-noticia.png. DELETE /noticias/99999 con token de Anunciante → HTTP 204. Pendiente (B) |
| S6 | Pago de una publicación ajena | POST /pagos con el id de una publicación de otro usuario | 403 | ✅ Pasó | S6-pago-ajeno.png («Esta publicación no le pertenece») |
| S7 | Datos inválidos | POST /auth/registro con cuerpo vacío | 400 con `detalles` campo por campo | ✅ Pasó | S7-registro-vacio.png |
| S8 | JSON mal formado | Enviar un cuerpo JSON roto | 400 «El cuerpo de la solicitud no es un JSON válido» | ✅ Pasó | S8-json-invalido.png |
| S9 | Ruta inexistente | GET /api/xyz | 404 «La ruta GET /api/xyz no existe» | ✅ Pasó | S9-ruta-inexistente.png |
| S10 | ID inválido | GET /noticias/abc | 400 «ID inválido» | ✅ Pasó | S10-id-invalido.png |
| S11 | El servidor no se cae | Provocar varios errores seguidos | Todos responden con el formato `{ ok: false, error }` y el servidor sigue vivo | ✅ Pasó | S11-servidor-vivo.png |
| S12 | Contraseñas cifradas | Revisar la tabla `usuarios` | La columna `contrasena_hash` guarda un hash de bcrypt, no la contraseña | ✅ Pasó | S12-hashes-bcrypt.png (los 5 hashes empiezan con $2b$) |

## Registro de ejecución

| Fecha | Persona | Casos ejecutados | Observaciones |
|---|---|---|---|
| 2 dic 2026 | Maykel | 46: A1–A6, A10, A11, A13; C4–C7, C10, C11; P4, P5, P9, P10, P14, P15; D4, D5, D7–D11, D13–D18; S1–S12 | C3 sin ejecutar. C4, C5, S4 y S5 siguen fallando y quedan para corrección. Detalles en «Observaciones de la ejecución». |

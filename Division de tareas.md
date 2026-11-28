GlobalNews – División de tareas (3 personas)
Con tres personas conviene dividir por módulos completos (backend + interfaz de cada módulo) en 
lugar de por capas. Así cada persona domina de punta a punta una parte del sistema, lo que ayuda en la 
defensa (criterio 15) y en demostrar autoría (criterio 20). 
• Persona A – Núcleo: arquitectura, base de datos, autenticación, roles, manejo de errores y 
README. 
• Persona B – Noticias: CRUD de noticias y categorías, búsqueda, filtros, imágenes y mapa. 
• Persona C – Publicidad, integraciones y marca: rol Cliente Publicitario, pagos, widgets de API 
externa, logo, paleta y manual de usuario. 
Aun así, los tres tienen que entender el proyecto completo, porque la rúbrica pregunta sobre todo el 
código. 
Tareas compartidas (las tres personas) 
# 
Tarea 
Resultado 
C1 
Crear el repositorio y la carpeta ProyectoFinal
Integrantes 
Repo con ramas main, develop y una 
rama por funcionalidad 
C2 
Definir el contrato de la API: rutas, métodos, cuerpo 
de petición/respuesta y códigos HTTP 
Definir las interfaces/tipos TypeScript compartidos 
Documento o colección de 
Postman/Thunder Client 
C3 
C4 
Carpeta types/ sin uso de any 
Elegir nombre, API externa del widget, API de mapa 
y si se usa React o EJS 
Decisión escrita en el README 
C5 
Revisar los Pull Requests: cada PR lo aprueba al 
menos otra persona 
Historial de revisiones en el repo 
C6 
Pruebas integrales de punta a punta (cliente, 
publicitario, administrador) 
Lista de pruebas con resultado 
C7 
Ensayo de la defensa: cada uno explica la parte de 
los otros dos 
Los tres pueden responder sobre todo 
el sistema 
Persona A – Núcleo: arquitectura, base de datos y seguridad 
Arquitectura y configuración 
• Proyecto Node.js + Express + TypeScript con tsconfig en modo estricto. 
• Estructura MVC / Clean Architecture: routes/, controllers/, services/, models/ o 
repositories/, middlewares/, config/. 
• Conexión a PostgreSQL, .env / .env.example y scripts npm run dev / npm run build. 
• Esqueleto del frontend (proyecto React o vistas EJS con Bootstrap 5) para que B y C trabajen 
encima. 
Base de datos (PostgreSQL) 
• Modelo relacional y script SQL: usuarios, roles, planes_suscripcion, categorias, 
noticias, palabras_clave, noticia_palabra_clave, paquetes_pauta, 
publicaciones_publicitarias, pagos. 
• Llaves primarias y foráneas con integridad referencial. 
• Datos de prueba (seed) y diagrama entidad-relación. 
Autenticación y roles (backend + interfaz) 
• Registro con selección de uno de los 3 planes de suscripción. 
• Login con contraseñas hasheadas con bcrypt y token (JWT o sesión). 
• Middlewares de autenticación y autorización por rol (Cliente, Cliente Publicitario, 
Administrador). 
• Pantallas de registro e inicio de sesión, y rutas protegidas en la interfaz según el rol. 
Calidad y errores 
• Middleware centralizado de errores y clases de error propias. 
• Validación estricta de entradas (Zod o express-validator) que usan también B y C. 
• Respuestas con códigos 400, 401, 403, 404 y 500 sin caídas del servidor. 
Documentación 
• README.md: instalación, variables de entorno, creación de la base de datos, comandos y lista 
de endpoints. 
Persona B – Módulo de noticias y categorías 
Backend 
• CRUD completo de noticias (título, contenido, imagen/portada, categoría principal, palabras 
clave y ubicación) restringido al Administrador. 
• CRUD completo de categorías restringido al Administrador. 
• Subida de imágenes (por ejemplo con Multer) con validación de tipo y tamaño. 
• Endpoint de búsqueda por palabras clave y filtro por categoría. 
Interfaz del cliente 
• Página principal con tarjetas de noticias. 
• Buscador por palabras clave y filtro dinámico por categorías. 
• Detalle de la noticia con imagen y mapa de la ubicación (Leaflet/OpenStreetMap o Google 
Maps). 
Panel del administrador 
• Tablas y formularios para el CRUD de noticias y categorías. 
• Carga de imagen y selección de la ubicación en el mapa al crear o editar una noticia. 
Documentación 
• Comentarios en las funciones y componentes complejos del módulo. 
• Capturas de pantalla de su módulo para el manual de usuario. 
Persona C – Publicidad, integraciones e identidad visual 
Identidad visual 
• Logotipo original (versión para Navbar y Footer, en SVG o PNG escalable). 
• Paleta de colores: primario, secundario, neutros y colores de estado. 
• Tema global (variables CSS o tema de Bootstrap 5 / Tailwind) y layout con Navbar y Footer 
responsivos. 
Módulo Cliente Publicitario (backend + interfaz) 
• Listado de paquetes de pauta. 
• Carga del contenido: ficha de negocio, anuncio de producto o publirreportaje. 
• Pago en línea (pasarela en modo sandbox o simulada) y registro del pago. 
• Estado Pendiente de revisión al crear; vista del publicitario con el estado de sus publicaciones. 
• Bandeja del administrador para aprobar o rechazar publicaciones, y mostrar en el sitio solo las 
aprobadas. 
Widgets de API externa 
• Endpoint proxy en el backend para no exponer la llave de la API. 
• Componente de widgets en la página principal (por ejemplo clima con temperatura, ícono y 
ubicación, y tipo de cambio). 
• Estados de carga y de error que no afecten la navegación. 
Documentación 
• Manual de usuario en PDF con capturas para Cliente, Cliente Publicitario y Administrador (recibe 
las capturas de B). 
Relación con la rúbrica 
Criterio 
Responsable 
1, 2 – Entrega a tiempo y nombre de carpeta 
Todos 
Criterio 
Responsable 
3 – Arquitectura modular en TypeScript 
A 
4 – Esquema relacional en PostgreSQL 
A 
5 – Registro/login con bcrypt y rutas por rol 
A 
6 – Rol Cliente Publicitario 
C 
7, 8 – Búsqueda, filtros y CRUD 
B 
9 – Widgets de API externa 
C 
10 – Logo y paleta 
C 
11 – Manejo centralizado de errores 
A 
12, 18 – Tipado estricto y buenas prácticas 
Todos 
13, 19 – Interfaz y diseño 
B y C 
14, 15, 20, 21 – Trabajo en equipo, defensa, autoría y uso 
responsable de IA 
Todos 
16 – README y manual de usuario 
A (README) · C (manual)
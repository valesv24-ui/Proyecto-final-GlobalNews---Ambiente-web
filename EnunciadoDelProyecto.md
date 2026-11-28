Descripción del proyecto:
El proyecto consiste en el diseño, desarrollo y documentación de un sistema web integral de 
publicación de noticias denominado "GlobalNews" (o el nombre que asignes). La solución 
debe implementar una arquitectura robusta, escalable y segura utilizando Node.js con 
Express, TypeScript y PostgreSQL en el backend, junto con una interfaz gráfica intuitiva 
desarrollada en React (o plantillas EJS con Bootstrap 5).  
Objetivos del proyecto 
Backend: Construir un servidor en Express y TypeScript aplicando buenas prácticas de 
programación (patrón MVC/Clean Architecture), manejo centralizado de errores y tipado 
estricto.  
Persistencia de datos: Diseñar y estructurar una base de datos relacional en PostgreSQL para 
almacenar información de usuarios, noticias y categorías con integridad referencial.  
Seguridad y control de acceso: Implementar un sistema de autenticación (registro e inicio de 
sesión) con cifrado de contraseñas y control de acceso basado en roles (Cliente y 
Administrador).  
Interfaz de usuario prototipada: Desarrollar una interfaz moderna, responsiva y visualmente 
agradable que permita a los clientes consultar noticias y a los administradores gestionar el 
ciclo de vida completo del contenido (CRUD). 
Identidad visual y Diseño de marca: Diseñar un logotipo representativo para la aplicación 
("GlobalNews" o el nombre elegido). El logo debe ser claro, escalable e integrarse de forma 
coherente en el encabezado (Navbar) y el pie de página (Footer) de la interfaz gráfica.  
También de definir una paleta de colores armónica y profesional (color primario, secundario, 
tonos neutros y colores de estado para alertas/acciones). La paleta debe aplicarse 
consistentemente en toda la plataforma (botones, tarjetas de noticias, formularios y 
tipografía) utilizando CSS nativo, Bootstrap o Tailwind CSS.  
Documentación y entrega: Elaborar una guía completa con el manual de usuario, 
documentación de código y especificación de instalación.  
Requerimientos funcionales 
A. Sistema de Autenticación y Usuarios 
1. Registro (suscripción) e inicio de sesión: Permite a los usuarios crear cuentas e 
iniciar sesión de forma segura utilizando hashing de contraseñas (ej. bcrypt). El usuario 
tiene 3 opciones para planes de suscripción. 
2. Gestión de roles: 
o Usuario cliente: Puede navegar, filtrar y visualizar las noticias publicadas por 
categoría o tema de interés.  
o Usuario cliente publicitario: El sistema debe permitir al usuario con rol 
"Cliente Publicitario" seleccionar un paquete de pauta disponible, cargar el 
contenido correspondiente (ficha de negocio, anuncio de producto o 
publirreportaje) y realizar el pago en línea. Toda publicación quedará en estado 
"Pendiente de revisión" hasta que un administrador editorial apruebe su 
difusión en el sitio. 
o Usuario administrador: Posee permisos exclusivos para realizar las 
operaciones CRUD sobre el catálogo de noticias y categorías. 
B. Módulo de noticias y categorías 
1. Registro y edición (CRUD): El administrador puede crear, leer, actualizar y eliminar noticias indicando título, contenido, imagen/portada, categoría principal y palabras clave (temas de interés).  
2. Consulta y filtros: El cliente puede buscar noticias mediante palabras clave o filtrarlas dinámicamente por categorías.  
C. Base de datos (PostgreSQL) 
1. Creación e implementación de esquemas para usuarios, noticias y categorías. Las noticias deben tener imagen y ubicación con mapa (usar API) 
2. Relaciones bien definidas con claves primarias y foráneas (FOREIGN KEY).  
D. API externas 
Desarrollar un módulo de widgets informativos en la interfaz principal del sitio de noticias 
mediante el consumo de las API externa pública (por ejemplo, OpenWeatherMap para el 
estado del tiempo, ExchangeRate-API para tipo de cambio de divisas o NewsAPI/API deportiva 
para marcadores). El componente debe realizar peticiones asíncronas, mostrar los datos 
actualizados en tiempo real (como temperatura actual, icono climático y ubicación) y gestionar adecuadamente los estados de carga y posibles errores de conexión sin afectar la navegación del portal.
Requerimientos técnicos y calidad de código 
1. Manejo integral de errores: La aplicación no debe caerse ante excepciones de la base de datos o entradas inválidas del usuario; debe responder con mensajes claros y códigos de estado HTTP adecuados (400, 401, 403, 404, 500).  
2. Estilo y diseño UI: La interfaz debe ser clara, moderna y fácil de navegar, utilizando Bootstrap 5 o Tailwind CSS.  
3. Buenas prácticas: Comentarios explicativos en funciones complejas, nomenclatura consistente y eliminación de código repetitivo. 
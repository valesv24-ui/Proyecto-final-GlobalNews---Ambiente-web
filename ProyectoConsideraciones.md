Para persona B y C
. Esta guía explica cómo dejar funcionando en su computadora lo que ya está
subido al repositorio, y qué piezas pueden reutilizar en sus módulos.
Repositorio: https://github.com/valesv24-ui/Proyecto-final-GlobalNews---Ambiente-web
1. Qué necesitan tener instalado
Programa
Versión
Node.js
22 o superior (LTS)
PostgreSQL + pgAdmin 14 o superior
Git
Cómo verificar
node -v
Abrir pgAdmin y entrar al servidor
Cualquiera reciente
Anoten la contraseña del usuario 
git --version
postgres , porque la van a necesitar en el paso 4. Si no
la recuerdan, en pgAdmin abran el Query Tool y ejecuten 
ALTER USER postgres PASSWORD
'NuevaClave123'; .
2. Obtener el código
Si todavía no tienen el repositorio:
git clone https://github.com/valesv24-ui/Proyecto-final-GlobalNews--
Ambiente-web.git
cd Proyecto-final-GlobalNews---Ambiente-web
Si ya lo tenían clonado, traigan los últimos cambios:
git pull
3. Crear la base de datos
En pgAdmin: clic derecho en Databases → Create → Database..., en Database escriban
globalnews y presionen Save. No hace falta cambiar nada en las otras pestañas.
4. Preparar el backend (carpeta 
server )
cd server
npm install
copy .env.example .env
Abran 
server/.env y completen estas líneas:
DB_PASSWORD=la_contraseña_de_postgres
JWT_SECRET=el_texto_que_genere_el_comando_de_abajo
Para generar el 
JWT_SECRET , ejecuten este comando y copien lo que sale:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
Si su PostgreSQL no usa el puerto 5432, cambien también 
DB_PORT . Pueden ver el puerto
en pgAdmin: clic derecho en el servidor → Properties → Connection → Port.
Después creen las tablas y carguen los datos de prueba:
npm run db:reset
Debe salir "Datos de prueba cargados correctamente".
5. Preparar el frontend (carpeta 
client )
cd ../client
npm install
copy .env.example .env
El 
client/.env no hay que editarlo.
6. Correr el proyecto
Se necesitan dos terminales abiertas al mismo tiempo. Si cierran una, esa parte se apaga
Terminal
Comando
Qué debe salir
1 – API
cd server y luego 
dev
2 
Interfaz
npm run
Conectado a PostgreSQL (globalnews) y
GlobalNews API corriendo en
http://localhost:3001
cd client y luego 
dev
npm run
Local: http://localhost:5173/
Abran http://localhost:5173. Si dice "API de GlobalNews funcionando" en verde, todo
quedó bien.
7. Usuarios para probar
Todos usan la contraseña 
Correo
GlobalNews2026!
Rol
admin@globalnews.com
cliente@globalnews.com
Para probar
Administrador CRUD de noticias y categorías, aprobar
publicaciones
Cliente
publicidad@globalnews.com
Publicitario
Ver, buscar y filtrar noticias
Paquetes, publicaciones y pagos
La base también trae 6 categorías, 8 palabras clave, 4 noticias con ubicación, 3 paquetes
de pauta y 1 publicación pagada en estado pendiente de revisión.
8. Errores comunes
Mensaje
Causa
createdb no se
reconoce...
Falta la variable de
entorno JWT_SECRET
PostgreSQL no está
en el PATH de
Windows
Falta esa línea en
ECONNREFUSED ...
5432
server/.env
Solución
Crear la base desde pgAdmin (paso 3)
Agregarla (paso 4)
PostgreSQL apagado
o con otro puerto
Revisar 
DB_PORT en 
server/.env
Page 3 of 6
GlobalNews – Guía para correr el proyecto
Mensaje
Causa
Solución
la autentificación
password falló
DB_PASSWORD no
coincide
database
"globalnews" does not
exist
Cannot GET / en
localhost:3001
La página dice "No se
pudo conectar con el
servidor"
No se creó la base o
el nombre está mal
escrito
No es un error: la API
solo responde en
/api/...
Corregir la contraseña o cambiarla con
ALTER USER
Crearla con el nombre 
minúscula
Probar con
globalnews en
http://localhost:3001/api/salud
La terminal 1 (API) no
está corriendo
Cannot find module
...
Faltan dependencias
nuevas después de
un 
git pull
9. Cada vez que hagan git pull
Si cambió algún 
Ejecutar 
Ejecutar 
client
package.json , ejecuten 
npm run dev en 
server
npm install en 
server y en
npm install en esa carpeta.
Si cambió 
server/database/schema.sql o 
server/scripts/seed.ts , ejecuten 
run db:reset . Ojo: esto borra los datos y vuelve a cargar los de prueba.
Si alguien agrega una variable nueva a 
npm
.env.example , cópienla también a su 
.env .
Nunca suban su 
.env : tiene sus contraseñas, y ya está en 
.gitignore .
10. Lo que ya está listo para usar en sus módulos
Backend (
server/src )
Backend (
server/src )
Pieza
autenticar y 
autorizar
(m
iddlewares/auth.ts )
Para qué sirve
Ejemplo
Exigen sesión y rol;
dan 401 o 403
automáticamente
req.usuario
El id y el rol del
usuario con sesión
router.post('/', autenticar,
autorizar('administrador'),
crear)
req.usuario.id
Page 4 of 6
GlobalNews – Guía para correr el proyecto
Pieza
Para qué sirve
Ejemplo
validar
(m
iddlewares/validar.ts )
esquemaIdParam
(v
alidators/comunes.ts )
Clases de error
(
utils/errores.ts )
Valida body, params o
query con Zod y
responde 400 con el
error de cada campo
validar({ body:
esquemaNoticia })
Valida y convierte el
:id de la URL
validar({ params:
esquemaIdParam })
Basta con lanzarlas;
el manejador central
responde
throw new
ErrorNoEncontrado('La noticia
no existe')
pool (
config/db.ts )
Ejecuta consultas en
PostgreSQL
pool.query('SELECT ... WHERE
id = $1', [id])
Organicen su código igual que el módulo de autenticación: 
services/ → 
routes/ → 
controllers/ →
models/ . Después registren sus rutas en 
routes/index.ts . Usen siempre
parámetros 
$1, $2... en el SQL, nunca concatenen texto en la consulta.
Frontend (
client/src )
Pieza
peticion()
(s
ervices/api.ts )
Para qué sirve
Ejemplo
Llama a la API con el
token incluido y
lanza 
await peticion<{ noticias:
Noticia[] }>('/noticias')
ErrorApi con
el mensaje del
servidor
ErrorApi
useAuth()
RutaProtegida y los
grupos 
admin /
publicidad en
router.tsx
CampoFormulario
Mensaje general y
errores por campo
Quién inició sesión y
cuál es su rol
Protegen páginas
por rol
Campo con etiqueta
y su mensaje de
error
error.errorDeCampo('titulo')
const { usuario } = useAuth()
Agregar sus páginas dentro de
children
<CampoFormulario id="titulo"
etiqueta="Título" error={...} />
Page 5 of 6
GlobalNews – Guía para correr el proyecto
Pieza
Para qué sirve
Ejemplo
Colores en 
index.css
Paleta provisional
(Maykel la
reemplaza)
11. Qué le toca a cada uno
bg-primario , 
text-secundario ,
text-error
Persona B (Noticias): el CRUD de noticias y categorías en la API, con subida de
imágenes; la búsqueda por palabra clave y el filtro por categoría; las páginas de inicio y de
detalle con el mapa; el panel del administrador para noticias y categorías. Al terminar,
agreguen sus endpoints a la sección Noticias y categorías del README.
Persona C (Publicidad y marca): el logo y la paleta (en 
index.css , el 
Navbar y el 
Footer );
el flujo completo del publicitario (paquete → contenido → pago → pendiente de revisión); la
bandeja del administrador para aprobar o rechazar; los widgets de API externa, con la llave
guardada en el 
.env del servidor; y el manual de usuario. Al terminar, agreguen sus
endpoints a la sección Publicidad y widgets del README
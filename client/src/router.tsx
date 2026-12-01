import { createBrowserRouter } from 'react-router';
import { LayoutPrincipal } from './layouts/LayoutPrincipal';
import RutaProtegida from './components/RutaProtegida';
import InicioPage from './pages/InicioPage';
import LoginPage from './pages/LoginPage';
import RegistroPage from './pages/RegistroPage';
import PerfilPage from './pages/PerfilPage';
import SinPermisoPage from './pages/SinPermisoPage';
import NoEncontradoPage from './pages/NoEncontradoPage';
import { AdminNewsPage } from './pages/AdminNewsPage.js';
import { AdminCategoryPage } from './pages/AdminCategoryPage.js';
import { NewsDetail } from './components/NewsDetail.js';
import PaquetesPage from './pages/PaquetesPage';
import ContenidoPage from './pages/ContenidoPage';
import PagoPage from './pages/PagoPage';
import MisPublicacionesPage from './pages/MisPublicacionesPage';
import AdminPublicacionesPage from './pages/AdminPublicacionesPage';

/**
 * Rutas de la aplicación. Cada integrante agrega aquí las páginas de su módulo:
 *  - Persona A: /auth/... (público/auth)
 *  - Persona B: /noticias/:id (pública) y /admin/noticias, /admin/categorias (administrador)
 *  - Persona C: /publicidad/... (publicitario) y /admin/publicaciones (administrador)
 *  - Persona A: /auth/... (público/auth)
 */
export const router = createBrowserRouter([
  {
    path: '/',
    element: <LayoutPrincipal />,
    children: [
      // Rutas públicas
      { index: true, element: <InicioPage /> },
      { path: 'noticias/:id', element: <NewsDetail /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'registro', element: <RegistroPage /> },
      { path: 'sin-permiso', element: <SinPermisoPage /> },

      // Cualquier usuario con sesión iniciada
      {
        element: <RutaProtegida />,
        children: [
          { path: 'perfil', element: <PerfilPage /> },
        ],
      },

      // Solo administrador y publicitario (Personas B y C)
      {
        path: 'admin',
        element: <RutaProtegida roles={['administrador', 'publicitario']} />,
        children: [
          { path: 'noticias', element: <AdminNewsPage /> },
          { path: 'categorias', element: <AdminCategoryPage /> },
        ],
      },

      // Solo administrador: bandeja de revisión de publicidad (Persona C).
      // Va aparte del grupo anterior porque ese también deja entrar al publicitario.
      {
        path: 'admin',
        element: <RutaProtegida roles={['administrador']} />,
        children: [
          { path: 'publicaciones', element: <AdminPublicacionesPage /> },
        ],
      },

      // Flujo del publicitario (Persona C)
      {
        path: 'publicidad',
        element: <RutaProtegida roles={['publicitario']} />,
        children: [
          { path: 'paquetes', element: <PaquetesPage /> },
          { path: 'contenido', element: <ContenidoPage /> },
          { path: 'pago', element: <PagoPage /> },
          { path: 'publicaciones', element: <MisPublicacionesPage /> },
        ],
      },

      { path: '*', element: <NoEncontradoPage /> },
    ],
  },
]);

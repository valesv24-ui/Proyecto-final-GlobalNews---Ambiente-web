import { useEffect, useState } from 'react';
import { ErrorApi, peticion } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { noticiasService } from '../services/noticiasService.js';
import type { Noticia } from '../services/noticiasService.js';
import { categoriasService } from '../services/categoriasService.js';
import type { Categoria } from '../services/categoriasService.js';
import { NewsList } from '../components/NewsList.js';
import { NewsDetailModal } from '../components/NewsDetailModal.js';
import { NewsFormModal } from '../components/NewsFormModal.js';
import WidgetsPanel from '../components/WidgetsPanel.js';
import PublicidadAprobada from '../components/PublicidadAprobada.js';

/**
 * Página de inicio.
 * - Sin sesión: bienvenida provisional (muestra que el frontend se comunica con la API).
 * - Con sesión iniciada: noticias creadas, buscador y filtro por categoría,
 *   igual que la vista de Noticias. Los permisos dependen del rol:
 *   el administrador ve además los botones de editar/eliminar y "Nueva Noticia";
 *   el cliente y el publicitario solo pueden ver las noticias.
 */
export default function InicioPage() {
  const { usuario, cargando } = useAuth();

  if (cargando) return <p className="py-10 text-center">Verificando sesión...</p>;
  if (!usuario) return <BienvenidaPublica />;
  return <InicioConSesion esAdministrador={usuario.rol === 'administrador'} nombre={usuario.nombre} />;
}

/** Bienvenida para visitantes sin sesión: misma página que antes */
function BienvenidaPublica() {
  const [estadoApi, setEstadoApi] = useState<'cargando' | 'ok' | 'error'>('cargando');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    peticion<{ estado: string; mensaje: string }>('/salud')
      .then((datos) => { setEstadoApi('ok'); setMensaje(datos.mensaje); })
      .catch((error: unknown) => {
        setEstadoApi('error');
        setMensaje(error instanceof ErrorApi ? error.message : 'Error desconocido');
      });
  }, []);

  return (
    <section className="space-y-4">
      <h1 className="text-3xl font-bold text-primario">Bienvenido a GlobalNews</h1>
      <p className={estadoApi === 'error' ? 'text-error' : estadoApi === 'ok' ? 'text-exito' : ''}>
        {estadoApi === 'cargando' ? 'Conectando con la API...' : mensaje}
      </p>
      <p className="text-slate-500">Inicia sesión o regístrate para consultar las noticias.</p>

      {/* Widgets informativos (tipo de cambio y clima de Alajuela) para visitantes */}
      <div className="pt-4">
        <WidgetsPanel />
      </div>
    </section>
  );
}

/** Inicio con sesión: listado, buscador y filtro por categoría (igual que en Noticias) */
function InicioConSesion({ esAdministrador, nombre }: { esAdministrador: boolean; nombre: string }) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [noticiaFormulario, setNoticiaFormulario] = useState<Noticia | null>(null);
  const [noticiaVista, setNoticiaVista] = useState<Noticia | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  const openEditModal = (noticia: Noticia) => {
    setNoticiaFormulario(noticia);
    setIsFormOpen(true);
  };

  const openCreateModal = () => {
    setNoticiaFormulario(null);
    setIsFormOpen(true);
  };

  const openViewModal = (noticia: Noticia) => {
    setNoticiaVista(noticia);
    setIsViewModalOpen(true);
  };

  const handleEliminar = async (noticia: Noticia) => {
    if (confirm('¿Eliminar esta noticia?')) {
      try {
        await noticiasService.eliminar(noticia.id);
        window.location.reload();
      } catch (err) {
        alert('Error al eliminar');
      }
    }
  };

  const recargar = () => window.location.reload();

  useEffect(() => {
    const fetchCategorias = async () => {
      try {
        const data = await categoriasService.listar();
        setCategorias(data);
      } catch (err) {
        console.error('Error cargando categorías', err);
      }
    };
    fetchCategorias();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Hola, {nombre}</h1>
        {esAdministrador && (
          <button
            onClick={openCreateModal}
            className="bg-primario text-white px-6 py-2 rounded-lg hover:bg-primario-hover transition-all shadow-md font-semibold"
          >
            Nueva Noticia
          </button>
        )}
      </div>

      {/* Layout principal: widgets a la izquierda, noticias al centro y
          publicidad aprobada y vigente a la derecha. */}
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)_300px]">
        <aside>
          <WidgetsPanel />
        </aside>

        {/* Buscador, filtro por categoría y noticias creadas: el mismo NewsList de la vista Noticias */}
        <NewsList
          canEdit={esAdministrador}
          canDelete={esAdministrador}
          onEdit={esAdministrador ? openEditModal : undefined}
          onDelete={esAdministrador ? handleEliminar : undefined}
          onView={openViewModal}
        />

        <PublicidadAprobada />
      </div>

      {isFormOpen && (
        <NewsFormModal
          noticia={noticiaFormulario}
          categorias={categorias}
          onClose={() => setIsFormOpen(false)}
          onGuardado={recargar}
        />
      )}

      {isViewModalOpen && (
        <NewsDetailModal
          noticia={noticiaVista}
          onClose={() => {
            setIsViewModalOpen(false);
            setNoticiaVista(null);
          }}
        />
      )}
    </div>
  );
}

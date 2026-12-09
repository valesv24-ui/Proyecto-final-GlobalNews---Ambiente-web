import { useState, useEffect } from 'react';
import { noticiasService } from '../services/noticiasService.js';
import type { Noticia } from '../services/noticiasService.js';
import { categoriasService } from '../services/categoriasService.js';
import type { Categoria } from '../services/categoriasService.js';
import { NewsList } from '../components/NewsList.js';
import { NewsDetailModal } from '../components/NewsDetailModal.js';
import { NewsFormModal } from '../components/NewsFormModal.js';

export const AdminNewsPage = () => {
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
        <h1 className="text-3xl font-bold text-slate-800">Gestión de Noticias</h1>
        <button 
          onClick={openCreateModal}
          className="bg-primario text-white px-6 py-2 rounded-lg hover:bg-primario-hover transition-all shadow-md font-semibold"
        >
          Nueva Noticia
        </button>
      </div>

      <NewsList 
        canEdit={true} 
        canDelete={true} 
        onEdit={openEditModal} 
        onDelete={handleEliminar} 
        onView={openViewModal}
      />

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
};

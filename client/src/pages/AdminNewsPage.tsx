import { useState, useEffect } from 'react';
import { noticiasService } from '../services/noticiasService.js';
import type { Noticia } from '../services/noticiasService.js';
import { categoriasService } from '../services/categoriasService.js';
import type { Categoria } from '../services/categoriasService.js';
import { NewsList } from '../components/NewsList.js';
import { NewsDetailModal } from '../components/NewsDetailModal.js';

export const AdminNewsPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedNoticia, setSelectedNoticia] = useState<Noticia | null>(null);

  const [editMode, setEditMode] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    titulo: '',
    resumen: '',
    contenido: '',
    categoria_id: '',
    autor_id: '',
    ubicacion_nombre: '',
    latitud: '',
    longitud: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  const openEditModal = (noticia: Noticia) => {
    setEditMode(noticia.id);
    setFormData({
      titulo: noticia.titulo,
      resumen: noticia.resumen,
      contenido: noticia.contenido,
      categoria_id: noticia.categoria_id.toString(),
      autor_id: noticia.autor_id?.toString() || '',
      ubicacion_nombre: noticia.ubicacion_nombre || '',
      latitud: noticia.latitud?.toString() || '',
      longitud: noticia.longitud?.toString() || '',
    });
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditMode(null);
    setFormData({
      titulo: '',
      resumen: '',
      contenido: '',
      categoria_id: '',
      autor_id: '',
      ubicacion_nombre: '',
      latitud: '',
      longitud: '',
    });
    setImageFile(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const openViewModal = (noticia: Noticia) => {
    setSelectedNoticia(noticia);
    setIsViewModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    data.append('titulo', formData.titulo);
    data.append('resumen', formData.resumen);
    data.append('contenido', formData.contenido);
    data.append('categoria_id', formData.categoria_id);
    data.append('autor_id', formData.autor_id);
    data.append('ubicacion_nombre', formData.ubicacion_nombre);
    data.append('latitud', formData.latitud);
    data.append('longitud', formData.longitud);
    if (imageFile) data.append('imagen', imageFile);
    
    try {
      if (editMode) {
        await noticiasService.actualizar(editMode, data);
      } else {
        await noticiasService.crear(data);
      }
      setIsModalOpen(false);
      window.location.reload();
    } catch (err) {
      alert('Error al guardar la noticia');
    }
  };

  const handleEliminar = async (id: number) => {
    if (confirm('¿Eliminar esta noticia?')) {
      try {
        await noticiasService.eliminar(id);
        window.location.reload();
      } catch (err) {
        alert('Error al eliminar');
      }
    }
  };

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
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-all shadow-md font-semibold"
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

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl my-8 overflow-hidden">
            <div className="p-6 border-b bg-slate-50 flex justify-between items-center">
              <h2 className="text-xl font-semibold">{editMode ? 'Editar Noticia' : 'Nueva Noticia'}</h2>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  <input className="w-full rounded-lg border p-2 focus:ring-2 focus:ring-primary outline-none" placeholder="Título" value={formData.titulo} onChange={e => setFormData({...formData, titulo: e.target.value})} required />
                  <textarea className="w-full rounded-lg border p-2 h-24 focus:ring-2 focus:ring-primary outline-none" placeholder="Resumen" value={formData.resumen} onChange={e => setFormData({...formData, resumen: e.target.value})} required />
                  <textarea className="w-full rounded-lg border p-2 h-48 focus:ring-2 focus:ring-primary outline-none" placeholder="Contenido" value={formData.contenido} onChange={e => setFormData({...formData, contenido: e.target.value})} required />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <select className="w-full rounded-lg border p-2 focus:ring-2 focus:ring-primary outline-none" value={formData.categoria_id} onChange={e => setFormData({...formData, categoria_id: e.target.value})} required>
                      <option value="">Seleccionar Categoría</option>
                      {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                    </select>
                    <input className="w-full rounded-lg border p-2 focus: ring-2 focus:ring-primary outline-none" type="number" placeholder="Autor ID" value={formData.autor_id} onChange={e => setFormData({...formData, autor_id: e.target.value})} />
                  </div>
              
                  <div className="grid grid-cols-3 gap-4">
                    <input className="w-full rounded-lg border p-2 focus:ring-2 focus:ring-primary outline-none" placeholder="Latitud" value={formData.latitud} onChange={e => setFormData({...formData, latitud: e.target.value})} />
                    <input className="w-full rounded-lg border p-2 focus:ring-2 focus:ring-primary outline-none" placeholder="Longitud" value={formData.longitud} onChange={e => setFormData({...formData, longitud: e.target.value})} />
                    <input className="w-full rounded-lg border p-2 focus:ring-2 focus:ring-primary outline-none" placeholder="Ubicación" value={formData.ubicacion_nombre} onChange={e => setFormData({...formData, ubicacion_nombre: e.target.value})} />
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-slate-50 p-4 rounded-xl border">
                    <h3 className="font-semibold mb-3">Imagen de portada</h3>
                    <input type="file" onChange={e => setImageFile(e.target.files?.[0] || null)} className="w-full text-sm" />
                  </div>

                  <div className="flex flex-col gap-3">
                    <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-colors shadow-lg">
                      {editMode ? 'Actualizar Noticia' : 'Crear Noticia'}
                    </button>
                    {editMode && <button type="button" onClick={closeModal} className="w-full bg-slate-200 text-slate-700 py-2 rounded-lg font-medium">Cancelar</button>}
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {isViewModalOpen && (
        <NewsDetailModal 
          noticia={selectedNoticia} 
          onClose={() => {
            setIsViewModalOpen(false);
            setSelectedNoticia(null);
          }} 
        />
      )}
    </div>
  );
};
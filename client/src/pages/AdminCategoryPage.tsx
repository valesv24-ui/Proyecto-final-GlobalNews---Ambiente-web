import { useEffect, useState } from 'react';
import { categoriasService } from '../services/categoriasService.js';
import type { Categoria } from '../types/categoria.js';

export const AdminCategoryPage = () => {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  /** Categoría que se está editando; null significa que el modal está en modo creación */
  const [categoriaEditando, setCategoriaEditando] = useState<Categoria | null>(null);

  const fetchCategorias = async () => {
    try {
      const data = await categoriasService.listar();
      // peticion() ya devuelve solo el "data" de la respuesta { ok, data }
      setCategorias(data);
    } catch (err) {
      console.error(err);
      setError('Error al cargar categorías');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategorias();
  }, []);

  /** Cierra el modal y limpia el formulario, volviendo al modo creación */
  const cerrarModal = () => {
    setIsModalOpen(false);
    setCategoriaEditando(null);
    setNombre('');
    setDescripcion('');
  };

  /** Precarga la categoría elegida en el formulario y abre el modal en modo edición */
  const abrirEdicion = (cat: Categoria) => {
    setCategoriaEditando(cat);
    setNombre(cat.nombre);
    setDescripcion(cat.descripcion);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (categoriaEditando) {
        await categoriasService.actualizar(categoriaEditando.id, { nombre, descripcion });
      } else {
        await categoriasService.crear({ nombre, descripcion });
      }
      cerrarModal();
      fetchCategorias();
    } catch (err) {
      alert(categoriaEditando ? 'Error al actualizar la categoría' : 'Error al crear categoría');
    }
  };

  const handleEliminar = async (id: number) => {
    if (confirm('¿Eliminar esta categoría?')) {
      try {
        await categoriasService.eliminar(id);
        fetchCategorias();
      } catch (err) {
        alert('No se puede eliminar la categoría porque tiene noticias asociadas.');
      }
    }
  };

  if (loading) return <div className="container mx-auto px-4 py-8 text-center text-slate-500">Cargando categorías...</div>;
  if (error) return <div className="container mx-auto px-4 py-8 text-error text-center">{error}</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Gestión de Categorías</h1>
        <button 
          onClick={() => { setCategoriaEditando(null); setNombre(''); setDescripcion(''); setIsModalOpen(true); }}
          className="bg-primario text-white px-6 py-2 rounded-lg hover:bg-primario-hover transition-all shadow-md font-semibold"
        >
          Nueva Categoría
        </button>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden my-auto">
            <div className="p-6 border-b bg-slate-50 flex justify-between items-center">
              <h2 className="text-xl font-semibold">{categoriaEditando ? 'Editar Categoría' : 'Crear Nueva Categoría'}</h2>
              <button onClick={cerrarModal} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700">Nombre</label>
                <input 
                  className="w-full rounded-lg border p-2 focus:ring-2 focus:ring-primario-claro outline-none transition-all" 
                  type="text" 
                  required 
                  value={nombre} 
                  onChange={e => setNombre(e.target.value)} 
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700">Descripción</label>
                <textarea 
                  className="w-full rounded-lg border p-2 focus:ring-2 focus:ring-primario-claro outline-none h-24 resize-none transition-all" 
                  value={descripcion} 
                  onChange={e => setDescripcion(e.target.value)} 
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={cerrarModal}
                  className="flex-1 bg-slate-100 text-slate-700 py-2 rounded-lg hover:bg-slate-200 transition-colors font-medium"
                >
                  Cancelar
                </button>
                <button type="submit" className="flex-1 bg-primario text-white py-2 rounded-lg hover:bg-primario-hover transition-colors font-medium">
                  {categoriaEditando ? 'Guardar cambios' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md overflow-hidden border border-slate-200">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Nombre</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Descripción</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {categorias.map((cat) => (
                <tr key={cat.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">{cat.nombre}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-slate-500">{cat.descripcion}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex items-center justify-center gap-4">
                      <button
                        onClick={() => abrirEdicion(cat)}
                        className="text-primario hover:text-primario-hover transition-colors font-medium"
                      >
                        Editar
                      </button>
                      <button 
                        onClick={() => handleEliminar(cat.id)}
                        className="text-error hover:text-error/80 transition-colors font-medium"
                      >
                        Eliminar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {categorias.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-slate-500">No hay categorías disponibles.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

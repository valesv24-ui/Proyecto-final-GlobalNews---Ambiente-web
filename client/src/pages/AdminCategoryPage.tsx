import { useEffect, useState } from 'react';
import { categoriasService } from '../services/categoriasService.js';

export const AdminCategoryPage = () => {
  const [categorias, setCategorias] = useState<any[]>([]);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCategorias = async () => {
    try {
      const data = await categoriasService.listar();
      setCategorias(Array.isArray(data) ? data : []);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await categoriasService.crear({ nombre, descripcion });
      setNombre('');
      setDescripcion('');
      fetchCategorias();
    } catch (err) {
      alert('Error al crear categoría');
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

  if (loading) return <div className="container mx-auto px-4 py-8">Cargando categorías...</div>;
  if (error) return <div className="container mx-auto px-4 py-8 text-red-500">{error}</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Gestión de Categorías</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-md h-fit">
          <h2 className="text-xl font-semibold mb-4">Nueva Categoría</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Nombre</label>
              <input 
                className="w-full rounded-lg border p-2" 
                type="text" 
                required 
                value={nombre} 
                onChange={e => setNombre(e.target.value)} 
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Descripción</label>
              <textarea 
                className="w-full rounded-lg border p-2" 
                value={descripcion} 
                onChange={e => setDescripcion(e.target.value)} 
              />
            </div>
            <button type="submit" className="w-full bg-primary text-white py-2 rounded-lg hover:bg-primary-dark transition-colors">
              Crear Categoría
            </button>
          </form>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Nombre</th>
                  <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Descripción</th>
                  <th className="px-6 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {categorias.map((cat) => (
                  <tr key={cat.id}>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-900">{cat.nombre}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-slate-500">{cat.descripcion}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button 
                        onClick={() => handleEliminar(cat.id)}
                        className="text-red-600 hover:text-red-900 transition-colors"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
                {categorias.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-6 py-4 text-center text-slate-500">No hay categorías disponibles.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
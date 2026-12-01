import { useEffect, useState } from 'react';
import { noticiasService } from '../services/noticiasService.js';
import type { Noticia } from '../services/noticiasService.js';
import { categoriasService } from '../services/categoriasService.js';
import type { Categoria } from '../services/categoriasService.js';
import { NewsCard } from './NewsCard.js';

interface NewsListProps {
  canEdit?: boolean;
  canDelete?: boolean;
  // NewsCard siempre pasa la noticia completa (no solo el id)
  onEdit?: (noticia: Noticia) => void;
  onDelete?: (noticia: Noticia) => void;
  onView?: (noticia: Noticia) => void;
  onRefresh?: () => void;
}

export const NewsList = ({ canEdit, canDelete, onEdit, onDelete, onView, onRefresh }: NewsListProps) => {
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaId, setCategoriaId] = useState<number | undefined>(undefined);
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  const cargarNoticias = async () => {
    try {
      setLoading(true);
      const data = await noticiasService.listar({ 
        categoriaId, 
        busqueda: busqueda || undefined 
      });
      const result = Array.isArray(data) ? data : (data as any).data;
      setNoticias(Array.isArray(result) ? result : []);
      setError(null);
    } catch (err) {
      console.error('Error cargando noticias:', err);
      setError('Error al cargar las noticias.');
    } finally {
      setLoading(false);
      onRefresh?.();
    }
  };

  const cargarCategorias = async () => {
    try {
      const data = await categoriasService.listar();
      setCategorias(Array.isArray(data) ? data : (data as any).data);
    } catch (err) {
      console.error('Error cargando categorías', err);
    }
  };

  useEffect(() => {
    cargarCategorias();
    cargarNoticias();
  }, [categoriaId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    cargarNoticias();
  };

  if (error) return <div className="text-center py-10 text-red-500">{error}</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <form onSubmit={handleSearch} className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Buscar noticias..."
            className="rounded-lg border border-slate-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primario-claro"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
          <button 
            type="submit"
            className="rounded-lg bg-primario px-4 py-2 text-white hover:bg-primario-hover transition-colors"
          >
            Buscar
          </button>
        </form>

        <select
          className="rounded-lg border border-slate-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primario-claro"
          value={categoriaId || ''}
          onChange={(e) => setCategoriaId(e.target.value ? Number(e.target.value) : undefined)}
        >
          <option value="">Todas las categorías</option>
          {categorias.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.nombre}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primario-claro border-t-transparent"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {noticias.length > 0 ? (
            noticias.map((n) => (
              <NewsCard 
                key={n.id} 
                noticia={n} 
                canEdit={canEdit}
                canDelete={canDelete}
                onEdit={onEdit}
                onDelete={onDelete}
                onView={onView}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-20 text-slate-500">
              No se encontraron noticias.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

import { Link } from 'react-router';
import { resolverImagen } from '../services/api';
import type { Noticia } from '../services/noticiasService.js';
import { Eye, Edit, Trash2 } from 'lucide-react';

interface NewsCardProps {
  noticia: Noticia;
  canEdit?: boolean;
  canDelete?: boolean;
  onEdit?: (noticia: Noticia) => void;
  onDelete?: (noticia: Noticia) => void;
  onView?: (noticia: Noticia) => void;
}

export const NewsCard = ({ noticia, canEdit, canDelete, onEdit, onDelete, onView }: NewsCardProps) => {
  return (
    <div className="group relative overflow-hidden rounded-xl bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg border border-slate-100 flex flex-col h-full">
      <Link to={`/noticias/${noticia.id}`} className="block aspect-video w-full overflow-hidden bg-slate-200 relative">
        {noticia.imagen_url ? (
          <img
            src={resolverImagen(noticia.imagen_url)}
            alt={noticia.titulo}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">
            No image
          </div>
        )}
        
        {(canEdit || canDelete || onView) && (
          <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            {onView && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onView(noticia);
                }}
                className="p-2 bg-white/90 rounded-full text-slate-700 hover:bg-primario hover:text-white transition-colors shadow-sm"
                title="Ver"
              >
                <Eye className="h-4 w-4" />
              </button>
            )}
            {canEdit && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onEdit?.(noticia);
                }}
                className="p-2 bg-white/90 rounded-full text-slate-700 hover:bg-primario hover:text-white transition-colors shadow-sm"
                title="Editar"
              >
                <Edit className="h-4 w-4" />
              </button>
            )}
            {canDelete && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onDelete?.(noticia);
                }}
                className="p-2 bg-white/90 rounded-full text-red-600 hover:bg-red-500 hover:text-white transition-colors shadow-sm"
                title="Eliminar"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </Link>
      <div className="p-5 flex-grow">
        <span className="inline-block px-2 py-0.5 rounded bg-primario/10 text-primario text-xs font-semibold uppercase tracking-wide mb-2">
          {noticia.categoria?.nombre || 'General'}
        </span>
        <h3 className="text-lg font-bold text-slate-900 leading-tight group-hover:text-primario-claro transition-colors">
          {noticia.titulo}
        </h3>
        <p className="mt-2 text-sm text-slate-500 line-clamp-2">
          {noticia.resumen}
        </p>
      </div>
    </div>
  );
};

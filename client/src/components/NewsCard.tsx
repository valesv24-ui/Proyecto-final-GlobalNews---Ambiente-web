import { Link } from 'react-router';
import type { Noticia } from '../services/noticiasService.js';

export const NewsCard = ({ noticia }: { noticia: Noticia }) => {
  return (
    <div className="group overflow-hidden rounded-xl bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg border border-slate-100">
      <div className="aspect-video w-full overflow-hidden bg-slate-200">
        {noticia.imagen_url ? (
          <img
            src={noticia.imagen_url}
            alt={noticia.titulo}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">
            No image
          </div>
        )}
      </div>
      <div className="p-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
            {noticia.categoria?.nombre || 'General'}
          </span>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider">
            {new Date(noticia.creado_en).toLocaleDateString()}
          </span>
        </div>
        <h3 className="mb-2 text-lg font-bold text-slate-800 line-clamp-2 group-hover:text-primary transition-colors">
          {noticia.titulo}
        </h3>
        <p className="mb-4 text-sm text-slate-600 line-clamp-3">
          {noticia.resumen}
        </p>
        <Link
          to={`/noticia/${noticia.id}`}
          className="inline-flex items-center text-sm font-semibold text-primary hover:text-primary-dark transition-colors"
        >
          Leer más
          <svg xmlns="http://www.w3.org/2000/svg" className="ml-1 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Link>
      </div>
    </div>
  );
};
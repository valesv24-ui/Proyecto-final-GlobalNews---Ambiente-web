import { useEffect, useState } from 'react';
import { resolverImagen } from '../services/api';
import type { Noticia } from '../services/noticiasService.js';
import { MapaNoticia } from './MapaNoticia.js';

interface NewsDetailModalProps {
  noticia: Noticia | null;
  onClose: () => void;
}

export const NewsDetailModal = ({ noticia, onClose }: NewsDetailModalProps) => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (noticia) {
      setLoading(false);
    } else {
      setLoading(true);
    }
  }, [noticia]);

  if (loading || !noticia) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="relative bg-white w-full max-w-4xl my-8 overflow-hidden rounded-2xl shadow-2xl">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-white/80 hover:bg-white text-slate-800 rounded-full shadow-md transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="max-h-[90vh] overflow-y-auto">
          <header className="p-6 border-b bg-slate-50">
             <div className="flex items-center gap-2 text-sm font-semibold text-primario uppercase tracking-wider">
               <span className="rounded bg-primario/10 px-2.5 py-0.5">
                 {noticia.categoria?.nombre || 'General'}
               </span>
             </div>
             <h1 className="mt-4 text-3xl font-extrabold text-slate-900 md:text-4xl">
               {noticia.titulo}
             </h1>
             <div className="mt-2 text-slate-500 text-sm">
               {new Date(noticia.creado_en).toLocaleDateString('es-ES', { 
                 day: '2-digit', month: 'long', year: 'numeric' 
               })}
             </div>
          </header>

          {noticia.imagen_url && (
            <div className="aspect-video w-full overflow-hidden bg-slate-200">
              <img 
                src={resolverImagen(noticia.imagen_url)} 
                alt={noticia.titulo} 
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="p-8">
            <div className="prose prose-lg max-w-none text-slate-700 mb-8">
              {noticia.contenido.split('\n').map((p, i) => (
                <p key={i} className="mb-4">{p}</p>
              ))}
            </div>

            {noticia.palabras_clave && noticia.palabras_clave.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {noticia.palabras_clave.map((pk) => (
                  <span key={pk} className="rounded-full bg-slate-100 text-slate-600 px-3 py-1 text-xs font-medium">
                    #{pk}
                  </span>
                ))}
              </div>
            )}

            {noticia.latitud != null && noticia.longitud != null && (
              <section className="mt-8 border-t pt-8">
                <h2 className="text-2xl font-bold mb-4 text-slate-800">Ubicación</h2>
                <p className="mb-3 text-slate-500">
                  {noticia.ubicacion_nombre || 'Ubicación desconocida'} ·{' '}
                  {Number(noticia.latitud).toFixed(4)}, {Number(noticia.longitud).toFixed(4)}
                </p>
                <MapaNoticia
                  latitud={Number(noticia.latitud)}
                  longitud={Number(noticia.longitud)}
                  ubicacion={noticia.ubicacion_nombre}
                />
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
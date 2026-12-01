import { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { resolverImagen } from '../services/api';
import { noticiasService } from '../services/noticiasService.js';
import type { Noticia } from '../services/noticiasService.js';

export const NewsDetail = () => {
  const { id } = useParams();
  const [noticia, setNoticia] = useState<Noticia | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      noticiasService.obtener(Number(id))
        .then((data: Noticia | null) => {
          if (data) setNoticia(data);
          else setError('Noticia no encontrada');
        })
        .catch(() => setError('Error al cargar la noticia'))
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading) return <div className="container mx-auto px-4 py-20 text-center">Cargando...</div>;
  if (error) return <div className="container mx-auto px-4 py-20 text-center text-red-500">{error}</div>;
  if (!noticia) return null;

  return (
    <main className="container mx-auto px-4 py-8">
      <article className="max-w-4xl mx-auto">
        <header className="mb-8">
          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-primary uppercase tracking-wider">
            <span className="rounded bg-primary/10 px-2.5 py-0.5">
              {noticia.categoria?.nombre || 'General'}
            </span>
          </div>
          <h1 className="mb-4 text-4xl font-extrabold text-slate-900 md:text-5xl">
            {noticia.titulo}
          </h1>
          <div className="text-slate-500 text-sm">
            {new Date(noticia.creado_en).toLocaleDateString('es-ES', { 
              day: '2-digit', month: 'long', year: 'numeric' 
            })}
          </div>
        </header>

        {noticia.imagen_url && (
          <div className="mb-8 overflow-hidden rounded-2xl shadow-xl aspect-video">
            <img 
              src={resolverImagen(noticia.imagen_url)} 
              alt={noticia.titulo} 
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="prose prose-lg max-w-none text-slate-700 mb-12">
          {noticia.contenido.split('\n').map((p, i) => (
            <p key={i} className="mb-4">{p}</p>
          ))}
        </div>

        {noticia.palabras_clave && noticia.palabras_clave.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {noticia.palabras_clave.map((pk) => (
              <span key={pk} className="rounded-full bg-slate-100 text-slate-600 px-3 py-1 text-xs font-medium">
                #{pk}
              </span>
            ))}
          </div>
        )}

        {noticia.latitud && noticia.longitud && (
          <section className="mt-12 border-t pt-8">
            <h2 className="text-2xl font-bold mb-4 text-slate-800">Ubicación</h2>
            <div className="h-64 w-full rounded-xl bg-slate-200 overflow-hidden relative">
              <div className="absolute inset-0 flex items-center justify-center text-slate-500 p-4 text-center">
                <p>
                  [Mapa interactivo: {noticia.ubicacion_nombre || 'Ubicación desconocida'}]<br/>
                  Coordenadas: {Number(noticia.latitud).toFixed(4)}, {Number(noticia.longitud).toFixed(4)}
                </p>
              </div>
            </div>
          </section>
        )}
      </article>
    </main>
  );
};
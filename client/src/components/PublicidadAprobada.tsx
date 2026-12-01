import { useEffect, useState } from 'react';
import { Megaphone, ExternalLink } from 'lucide-react';
import { obtenerPublicacionesAprobadas } from '../services/publicacionesService';
import { resolverImagen } from '../services/api';
import type { Publicacion } from '../types/publicacion';

/**
 * Columna derecha del Inicio: publicidad aprobada por el administrador y dentro
 * de su ventana de vigencia (GET /api/publicaciones/aprobadas).
 */
export default function PublicidadAprobada() {
  const [publicaciones, setPublicaciones] = useState<Publicacion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [imagenesRotas, setImagenesRotas] = useState<Set<number>>(new Set());

  useEffect(() => {
    let cancelado = false;
    obtenerPublicacionesAprobadas()
      .then((datos) => {
        if (!cancelado) setPublicaciones(datos);
      })
      .catch(() => {
        if (!cancelado) setPublicaciones([]);
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });
    return () => {
      cancelado = true;
    };
  }, []);

  return (
    <aside aria-label="Publicidad" className="space-y-3">
      <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-slate-500">
        <Megaphone className="h-4 w-4 text-primario-claro" aria-hidden="true" />
        Publicidad
      </h2>

      {cargando && (
        <div aria-busy="true" className="space-y-3">
          {[1, 2].map((n) => (
            <div key={n} className="h-32 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      )}

      {!cargando && publicaciones.length === 0 && (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-4 text-center text-sm text-slate-500">
          Sin publicidad activa
        </p>
      )}

      {!cargando && publicaciones.map((publicacion) => {
        const imagen = resolverImagen(publicacion.imagen_url);
        return (
          <article key={publicacion.id} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <p className="border-b border-slate-100 bg-primario/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-primario">
              Publicidad · {publicacion.paquete_nombre}
            </p>
            {imagen && !imagenesRotas.has(publicacion.id) && (
              <img
                src={imagen}
                alt={`Anuncio: ${publicacion.titulo}`}
                onError={() => setImagenesRotas((previas) => new Set(previas).add(publicacion.id))}
                className="h-28 w-full object-cover"
              />
            )}
            <div className="p-3">
              <h3 className="text-sm font-bold text-slate-800">{publicacion.titulo}</h3>
              <p className="mt-1 line-clamp-3 text-xs text-slate-600">{publicacion.contenido}</p>
              {publicacion.enlace_url && (
                <a
                  href={publicacion.enlace_url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primario-claro underline"
                >
                  Visitar sitio
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>
          </article>
        );
      })}
    </aside>
  );
}

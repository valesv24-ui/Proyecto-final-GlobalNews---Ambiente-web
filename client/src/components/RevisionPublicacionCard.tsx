import { useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import EstadoPublicacionBadge from './EstadoPublicacionBadge';
import { NOMBRES_TIPO, type PublicacionAdmin } from '../types/publicacion';

interface Props {
  publicacion: PublicacionAdmin;
  procesando: boolean;
  error?: string;
  onAprobar: (publicacion: PublicacionAdmin) => void;
  onRechazar: (publicacion: PublicacionAdmin, motivo: string) => void;
}

const MAX_MOTIVO = 255;
const formatoFecha = new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'short', year: 'numeric' });

/** Solo se muestran imágenes y enlaces http(s): evita esquemas peligrosos como javascript: */
function urlSegura(valor: string | null): string | null {
  if (!valor) return null;
  try {
    const url = new URL(valor);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

function fechaLocal(texto: string): Date {
  const [anio, mes, dia] = texto.split('-').map(Number);
  return new Date(anio, mes - 1, dia);
}

/** Tarjeta de la bandeja: contenido completo de la publicación y botones para aprobar o rechazar. */
export default function RevisionPublicacionCard({ publicacion, procesando, error, onAprobar, onRechazar }: Props) {
  const [rechazando, setRechazando] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [errorMotivo, setErrorMotivo] = useState<string | null>(null);
  const [imagenRota, setImagenRota] = useState(false);

  const imagen = urlSegura(publicacion.imagen_url);
  const enlace = urlSegura(publicacion.enlace_url);
  const pendiente = publicacion.estado === 'pendiente_revision';

  function confirmarRechazo(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const texto = motivo.trim();
    if (!texto) return setErrorMotivo('Explica al anunciante por qué se rechaza');
    if (texto.length > MAX_MOTIVO) return setErrorMotivo(`Máximo ${MAX_MOTIVO} caracteres`);
    setErrorMotivo(null);
    onRechazar(publicacion, texto);
  }

  return (
    <article className="rounded-xl border border-slate-100 bg-white p-5 shadow-md">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold">{publicacion.titulo}</h2>
          <p className="text-sm text-slate-500">
            {NOMBRES_TIPO[publicacion.tipo]} · Paquete {publicacion.paquete_nombre} ({publicacion.paquete_duracion_dias} días)
          </p>
          <p className="text-sm text-slate-500">
            Enviada por <strong>{publicacion.anunciante_nombre}</strong> ({publicacion.anunciante_correo}) el{' '}
            {formatoFecha.format(new Date(publicacion.creado_en))}
          </p>
        </div>
        <EstadoPublicacionBadge estado={publicacion.estado} />
      </div>

      <p className="mt-4 whitespace-pre-line break-words text-sm">{publicacion.contenido}</p>

      {imagen && !imagenRota && (
        <img
          src={imagen}
          alt={`Imagen de ${publicacion.titulo}`}
          onError={() => setImagenRota(true)}
          className="mt-3 max-h-48 rounded border border-slate-200 object-cover"
        />
      )}
      {imagen && imagenRota && <p className="mt-3 text-sm text-advertencia">La imagen enviada no se pudo cargar.</p>}

      {enlace && (
        <p className="mt-3 text-sm">
          Enlace:{' '}
          <a href={enlace} target="_blank" rel="noopener noreferrer" className="break-all text-primario-claro underline">
            {enlace}
          </a>
        </p>
      )}

      {publicacion.estado === 'aprobada' && publicacion.fecha_inicio && publicacion.fecha_fin && (
        <p className="mt-3 text-sm text-slate-600">
          Visible del {formatoFecha.format(fechaLocal(publicacion.fecha_inicio))} al {formatoFecha.format(fechaLocal(publicacion.fecha_fin))}.
        </p>
      )}
      {publicacion.estado === 'rechazada' && (
        <p className="mt-3 rounded bg-error/10 p-3 text-sm text-error">
          <strong>Motivo del rechazo:</strong> {publicacion.motivo_rechazo}
        </p>
      )}

      {error && <p role="alert" className="mt-3 rounded bg-error/10 p-3 text-sm text-error">{error}</p>}

      {pendiente && !rechazando && (
        <div className="mt-4 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            disabled={procesando}
            onClick={() => onAprobar(publicacion)}
            className="inline-flex items-center gap-1 rounded bg-exito px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60"
          >
            <Check className="h-4 w-4" aria-hidden="true" />
            {procesando ? 'Procesando...' : 'Aprobar'}
          </button>
          <button
            type="button"
            disabled={procesando}
            onClick={() => setRechazando(true)}
            className="inline-flex items-center gap-1 rounded border border-error px-4 py-2 text-sm font-semibold text-error hover:bg-error/10 disabled:opacity-60"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Rechazar
          </button>
        </div>
      )}

      {pendiente && rechazando && (
        <form onSubmit={confirmarRechazo} noValidate className="mt-4 space-y-2 border-t border-slate-100 pt-4">
          <label htmlFor={`motivo-${publicacion.id}`} className="block text-sm font-medium">
            Motivo del rechazo (lo verá el anunciante)
          </label>
          <textarea
            id={`motivo-${publicacion.id}`}
            rows={3}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            aria-invalid={errorMotivo ? true : undefined}
            className={`w-full rounded border px-3 py-2 outline-none focus:ring-2 focus:ring-primario-claro ${errorMotivo ? 'border-error' : 'border-gray-300'}`}
          />
          <div className="flex justify-between text-sm">
            <p className="text-error">{errorMotivo}</p>
            <p className="text-slate-500">{motivo.trim().length}/{MAX_MOTIVO}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={procesando} className="rounded bg-error px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-60">
              {procesando ? 'Procesando...' : 'Confirmar rechazo'}
            </button>
            <button type="button" disabled={procesando} onClick={() => setRechazando(false)} className="rounded border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-slate-50">
              Cancelar
            </button>
          </div>
        </form>
      )}
    </article>
  );
}

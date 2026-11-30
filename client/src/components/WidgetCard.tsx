import type { ReactNode } from 'react';

interface Props {
  titulo: string;
  cargando: boolean;
  error: string | null;
  onReintentar: () => void;
  children: ReactNode;
}

/**
 * Marco común de un widget: título y los tres estados (cargando, error, con datos).
 * Un fallo se queda dentro de su tarjeta y no afecta al resto de la página.
 */
export default function WidgetCard({ titulo, cargando, error, onReintentar, children }: Props) {
  return (
    <article className="rounded-xl border border-slate-100 bg-white p-4 shadow-md" aria-busy={cargando}>
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">{titulo}</h2>

      {cargando && (
        <div className="space-y-2" role="status" aria-label={`Cargando ${titulo}`}>
          <div className="h-8 w-24 animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
        </div>
      )}

      {!cargando && error && (
        <div role="alert" className="text-sm">
          <p className="text-error">{error}</p>
          <button
            type="button"
            onClick={onReintentar}
            className="mt-2 rounded border border-error px-3 py-1 font-semibold text-error hover:bg-error/10"
          >
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && children}
    </article>
  );
}

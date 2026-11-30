import { useEffect, useState } from 'react';
import RevisionPublicacionCard from '../components/RevisionPublicacionCard';
import { obtenerPublicacionesAdmin, revisarPublicacion } from '../services/revisionService';
import type { DecisionRevision, PublicacionAdmin } from '../types/publicacion';

type Filtro = 'pendiente_revision' | 'aprobada' | 'rechazada';

const FILTROS: { valor: Filtro; texto: string }[] = [
  { valor: 'pendiente_revision', texto: 'Pendientes' },
  { valor: 'aprobada', texto: 'Aprobadas' },
  { valor: 'rechazada', texto: 'Rechazadas' },
];

const VACIO: Record<Filtro, string> = {
  pendiente_revision: 'No hay publicaciones pendientes de revisión. ¡Todo al día!',
  aprobada: 'Todavía no has aprobado publicaciones.',
  rechazada: 'Todavía no has rechazado publicaciones.',
};

/** Bandeja del administrador: revisar, aprobar o rechazar las publicaciones pagadas. */
export default function AdminPublicacionesPage() {
  const [publicaciones, setPublicaciones] = useState<PublicacionAdmin[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  const [filtro, setFiltro] = useState<Filtro>('pendiente_revision');
  const [procesandoId, setProcesandoId] = useState<number | null>(null);
  const [errorTarjeta, setErrorTarjeta] = useState<{ id: number; mensaje: string } | null>(null);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    let cancelado = false;
    obtenerPublicacionesAdmin()
      .then((datos) => {
        if (!cancelado) {
          setPublicaciones(datos);
          setError(null);
        }
      })
      .catch((e: unknown) => {
        if (!cancelado) setError(e instanceof Error ? e.message : 'No se pudo cargar la bandeja');
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });
    return () => {
      cancelado = true;
    };
  }, [intento]);

  function reintentar() {
    setCargando(true);
    setIntento((n) => n + 1);
  }

  async function decidir(publicacion: PublicacionAdmin, decision: DecisionRevision) {
    if (procesandoId !== null) return;
    setProcesandoId(publicacion.id);
    setErrorTarjeta(null);
    setAviso('');
    try {
      const actualizada = await revisarPublicacion(publicacion.id, decision);
      setPublicaciones((lista) => lista.map((p) => (p.id === actualizada.id ? actualizada : p)));
      setAviso(
        decision.resultado === 'aprobada'
          ? `«${publicacion.titulo}» fue aprobada y ya se muestra en el sitio.`
          : `«${publicacion.titulo}» fue rechazada y el anunciante verá el motivo.`,
      );
    } catch (e) {
      setErrorTarjeta({ id: publicacion.id, mensaje: e instanceof Error ? e.message : 'No se pudo guardar la decisión' });
    } finally {
      setProcesandoId(null);
    }
  }

  const visibles = publicaciones.filter((p) => p.estado === filtro);
  const cuenta = (valor: Filtro) => publicaciones.filter((p) => p.estado === valor).length;

  return (
    <section>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-primario">Revisión de publicidad</h1>
          <p className="mt-1 text-slate-500">Solo se muestran en el sitio las publicaciones que apruebes.</p>
        </div>
        {!cargando && !error && (
          <p className="text-sm text-slate-500">
            {cuenta('pendiente_revision')} pendiente{cuenta('pendiente_revision') === 1 ? '' : 's'} por revisar
          </p>
        )}
      </header>

      {/* Mensaje de confirmación; lo anuncian los lectores de pantalla */}
      <p role="status" aria-live="polite" className={aviso ? 'mb-4 rounded bg-exito/10 p-3 text-sm text-exito' : 'sr-only'}>
        {aviso}
      </p>

      {cargando && (
        <div className="space-y-4" aria-busy="true" aria-label="Cargando bandeja">
          {[1, 2].map((n) => (
            <div key={n} className="h-44 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      )}

      {!cargando && error && (
        <div role="alert" className="mx-auto max-w-md rounded-lg border border-error/30 bg-error/10 p-4 text-center">
          <p className="font-medium text-error">{error}</p>
          <button type="button" onClick={reintentar} className="mt-3 rounded bg-error px-4 py-1.5 text-sm font-semibold text-white hover:opacity-90">
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && (
        <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por estado">
              {FILTROS.map(({ valor, texto }) => (
                <button
                  key={valor}
                  type="button"
                  onClick={() => setFiltro(valor)}
                  aria-pressed={filtro === valor}
                  className={`rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
                    filtro === valor ? 'border-primario bg-primario text-white' : 'border-gray-300 bg-white hover:bg-slate-50'
                  }`}
                >
                  {texto} ({cuenta(valor)})
                </button>
              ))}
            </div>
            <p className="text-sm text-slate-500">
              Mostrando {visibles.length} de {publicaciones.length}
            </p>
          </div>

          {visibles.length === 0 ? (
            <p className="py-6 text-center text-slate-500">{VACIO[filtro]}</p>
          ) : (
            <div className="grid items-start gap-4 xl:grid-cols-2">
              {visibles.map((publicacion) => (
                <RevisionPublicacionCard
                  key={publicacion.id}
                  publicacion={publicacion}
                  procesando={procesandoId === publicacion.id}
                  error={errorTarjeta?.id === publicacion.id ? errorTarjeta.mensaje : undefined}
                  onAprobar={(p) => decidir(p, { resultado: 'aprobada' })}
                  onRechazar={(p, motivo) => decidir(p, { resultado: 'rechazada', motivo })}
                />
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}

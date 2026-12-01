import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import EstadoPublicacionBadge from '../components/EstadoPublicacionBadge';
import { obtenerMisPublicaciones } from '../services/publicacionesService';
import {
  NOMBRES_TIPO,
  type EstadoPago,
  type EstadoPublicacion,
  type Publicacion,
} from '../types/publicacion';

type Filtro = 'todas' | EstadoPublicacion;

const FILTROS: { valor: Filtro; texto: string }[] = [
  { valor: 'todas', texto: 'Todas' },
  { valor: 'pendiente_pago', texto: 'Pendientes de pago' },
  { valor: 'pendiente_revision', texto: 'En revisión' },
  { valor: 'aprobada', texto: 'Aprobadas' },
  { valor: 'rechazada', texto: 'Rechazadas' },
];

const formatoFecha = new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'short', year: 'numeric' });

/** Convierte "AAAA-MM-DD" a fecha local (evita que la zona horaria la corra un día). */
function fechaLocal(texto: string): Date {
  const [anio, mes, dia] = texto.split('-').map(Number);
  return new Date(anio, mes - 1, dia);
}

/** Vista del publicitario: todas sus publicaciones con el estado de cada una. */
export default function MisPublicacionesPage() {
  const navegar = useNavigate();
  const [publicaciones, setPublicaciones] = useState<Publicacion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);
  const [filtro, setFiltro] = useState<Filtro>('todas');

  useEffect(() => {
    let cancelado = false;
    obtenerMisPublicaciones()
      .then((datos) => {
        if (!cancelado) {
          setPublicaciones(datos);
          setError(null);
        }
      })
      .catch((e: unknown) => {
        if (!cancelado) setError(e instanceof Error ? e.message : 'No se pudieron cargar tus publicaciones');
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

  // Retoma el pago de una publicación que quedó pendiente de pago
  function pagar(publicacion: Publicacion) {
    const estado: EstadoPago = {
      paqueteId: publicacion.paquete_id,
      publicacionId: publicacion.id, // ya existe en el servidor: se paga directo, sin crear otra
      borrador: {
        tipo: publicacion.tipo,
        titulo: publicacion.titulo,
        contenido: publicacion.contenido,
        imagen_url: publicacion.imagen_url ?? '',
        enlace_url: publicacion.enlace_url ?? '',
      },
    };
    navegar('/publicidad/pago', { state: estado });
  }

  const visibles = filtro === 'todas' ? publicaciones : publicaciones.filter((p) => p.estado === filtro);
  const cuenta = (valor: Filtro) =>
    valor === 'todas' ? publicaciones.length : publicaciones.filter((p) => p.estado === valor).length;

  return (
    <section className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-primario">Mis publicaciones</h1>
          <p className="mt-1 text-slate-500">Crea una publicación, paga su paquete y sigue su revisión.</p>
        </div>
        <Link
          to="/publicidad/paquetes"
          className="rounded-lg bg-secundario px-4 py-2 font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
        >
          Nueva publicación
        </Link>
      </header>

      {cargando && (
        <div className="grid gap-4 sm:grid-cols-2" aria-busy="true" aria-label="Cargando publicaciones">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-40 animate-pulse rounded-xl bg-slate-200" />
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

      {!cargando && !error && publicaciones.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-slate-500">Todavía no tienes publicaciones.</p>
          <Link to="/publicidad/paquetes" className="mt-3 inline-block font-semibold text-primario-claro underline">
            Elige un paquete para empezar
          </Link>
        </div>
      )}

      {!cargando && !error && publicaciones.length > 0 && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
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
            <p className="py-6 text-center text-slate-500">No hay publicaciones en este estado.</p>
          ) : (
            <ul className="grid items-stretch gap-4 sm:grid-cols-2">
              {visibles.map((publicacion) => (
                <li key={publicacion.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        {NOMBRES_TIPO[publicacion.tipo]}
                      </p>
                      <h2 className="mt-0.5 truncate text-lg font-bold">{publicacion.titulo}</h2>
                    </div>
                    <EstadoPublicacionBadge estado={publicacion.estado} />
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                    <div>
                      <dt className="font-semibold text-slate-400">Paquete</dt>
                      <dd className="text-slate-700">{publicacion.paquete_nombre}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-400">Creada</dt>
                      <dd className="text-slate-700">{formatoFecha.format(new Date(publicacion.creado_en))}</dd>
                    </div>
                  </dl>

                  {publicacion.estado === 'pendiente_pago' && (
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-sm">
                      <p className="text-slate-600">Falta el pago para enviarla a revisión.</p>
                      <button type="button" onClick={() => pagar(publicacion)} className="rounded bg-primario px-4 py-1.5 font-semibold text-white hover:opacity-90">
                        Pagar ahora
                      </button>
                    </div>
                  )}

                  {publicacion.estado === 'pendiente_revision' && (
                    <p className="mt-4 border-t border-slate-100 pt-3 text-sm text-slate-600">
                      Pago recibido. Un administrador la revisará pronto.
                    </p>
                  )}

                  {publicacion.estado === 'aprobada' && publicacion.fecha_inicio && publicacion.fecha_fin && (
                    <p className="mt-4 border-t border-slate-100 pt-3 text-sm text-slate-600">
                      Visible en el sitio del {formatoFecha.format(fechaLocal(publicacion.fecha_inicio))} al{' '}
                      {formatoFecha.format(fechaLocal(publicacion.fecha_fin))}.
                    </p>
                  )}

                  {publicacion.estado === 'rechazada' && (
                    <p className="mt-4 rounded bg-error/10 p-3 text-sm text-error">
                      <strong>Motivo del rechazo:</strong> {publicacion.motivo_rechazo ?? 'No se indicó un motivo.'}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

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
    <section>
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold text-primario">Mis publicaciones</h1>
        <Link to="/publicidad/paquetes" className="rounded bg-secundario px-4 py-2 font-semibold text-texto hover:opacity-90">
          Nueva publicación
        </Link>
      </header>

      {cargando && (
        <div className="space-y-4" aria-busy="true" aria-label="Cargando publicaciones">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-xl bg-slate-200" />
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
        <div className="rounded-lg bg-white p-8 text-center shadow">
          <p className="text-slate-500">Todavía no tienes publicaciones.</p>
          <Link to="/publicidad/paquetes" className="mt-3 inline-block font-semibold text-primario-claro underline">
            Elige un paquete para empezar
          </Link>
        </div>
      )}

      {!cargando && !error && publicaciones.length > 0 && (
        <>
          <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filtrar por estado">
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

          {visibles.length === 0 ? (
            <p className="py-6 text-center text-slate-500">No hay publicaciones en este estado.</p>
          ) : (
            <ul className="space-y-4">
              {visibles.map((publicacion) => (
                <li key={publicacion.id} className="rounded-xl border border-slate-100 bg-white p-5 shadow-md">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold">{publicacion.titulo}</h2>
                      <p className="text-sm text-slate-500">
                        {NOMBRES_TIPO[publicacion.tipo]} · Paquete {publicacion.paquete_nombre} · Creada el{' '}
                        {formatoFecha.format(new Date(publicacion.creado_en))}
                      </p>
                    </div>
                    <EstadoPublicacionBadge estado={publicacion.estado} />
                  </div>

                  {publicacion.estado === 'pendiente_pago' && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
                      <p className="text-slate-600">Falta el pago para enviarla a revisión.</p>
                      <button type="button" onClick={() => pagar(publicacion)} className="rounded bg-primario px-4 py-1.5 font-semibold text-white hover:opacity-90">
                        Pagar ahora
                      </button>
                    </div>
                  )}

                  {publicacion.estado === 'pendiente_revision' && (
                    <p className="mt-3 text-sm text-slate-600">Pago recibido. Un administrador la revisará pronto.</p>
                  )}

                  {publicacion.estado === 'aprobada' && publicacion.fecha_inicio && publicacion.fecha_fin && (
                    <p className="mt-3 text-sm text-slate-600">
                      Visible en el sitio del {formatoFecha.format(fechaLocal(publicacion.fecha_inicio))} al{' '}
                      {formatoFecha.format(fechaLocal(publicacion.fecha_fin))}.
                    </p>
                  )}

                  {publicacion.estado === 'rechazada' && (
                    <p className="mt-3 rounded bg-error/10 p-3 text-sm text-error">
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

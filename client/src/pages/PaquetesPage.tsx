import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import PaqueteCard from '../components/PaqueteCard';
import { obtenerPaquetes } from '../services/paquetesService';
import type { PaquetePauta } from '../types/paquete';

/** Paso 1 del flujo del publicitario: elegir un paquete de pauta. */
export default function PaquetesPage() {
  const navegar = useNavigate();
  const [paquetes, setPaquetes] = useState<PaquetePauta[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let cancelado = false;
    obtenerPaquetes()
      .then((datos) => {
        if (!cancelado) {
          setPaquetes(datos);
          setError(null);
        }
      })
      .catch((e: unknown) => {
        if (!cancelado) setError(e instanceof Error ? e.message : 'No se pudieron cargar los paquetes');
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

  // Paso 2 (siguiente tarea): la pantalla de contenido recibirá el paquete elegido
  function elegir(paquete: PaquetePauta) {
    navegar(`/publicidad/contenido?paquete=${paquete.id}`);
  }

  // El paquete del medio se resalta cuando hay 3 o más
  const idDestacado = paquetes.length >= 3 ? paquetes[Math.floor(paquetes.length / 2)].id : null;

  return (
    <section>
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold text-primario">Paquetes de pauta</h1>
        <p className="mt-2 text-slate-500">Elige cuánto tiempo quieres que tu anuncio llegue a nuestros lectores.</p>
      </header>

      {cargando && (
        <div className="grid gap-6 md:grid-cols-3" aria-busy="true" aria-label="Cargando paquetes">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-xl bg-slate-200" />
          ))}
        </div>
      )}

      {!cargando && error && (
        <div role="alert" className="mx-auto max-w-md rounded-lg border border-error/30 bg-error/10 p-4 text-center">
          <p className="font-medium text-error">{error}</p>
          <button
            type="button"
            onClick={reintentar}
            className="mt-3 rounded bg-error px-4 py-1.5 text-sm font-semibold text-white hover:opacity-90"
          >
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && paquetes.length === 0 && (
        <p className="text-center text-slate-500">Por ahora no hay paquetes disponibles.</p>
      )}

      {!cargando && !error && paquetes.length > 0 && (
        <div className="grid gap-6 pt-3 md:grid-cols-2 lg:grid-cols-3">
          {paquetes.map((paquete) => (
            <PaqueteCard key={paquete.id} paquete={paquete} destacado={paquete.id === idDestacado} onElegir={elegir} />
          ))}
        </div>
      )}
    </section>
  );
}

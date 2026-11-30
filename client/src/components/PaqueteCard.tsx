import { CalendarDays, Check } from 'lucide-react';
import type { PaquetePauta } from '../types/paquete';

interface Props {
  paquete: PaquetePauta;
  destacado?: boolean;
  onElegir: (paquete: PaquetePauta) => void;
}

const formatoMoneda = new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'USD' });

/** Tarjeta de un paquete de pauta: nombre, precio, duración y botón para elegirlo. */
export default function PaqueteCard({ paquete, destacado = false, onElegir }: Props) {
  const precio = Number(paquete.precio);
  const precioPorDia = precio / paquete.duracion_dias;

  return (
    <article
      className={`relative flex h-full flex-col rounded-xl border bg-white p-6 shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
        destacado ? 'border-secundario ring-2 ring-secundario' : 'border-slate-100'
      }`}
    >
      {destacado && (
        <span className="absolute -top-3 left-6 rounded-full bg-secundario px-3 py-0.5 text-xs font-bold uppercase tracking-wide text-texto">
          Más elegido
        </span>
      )}

      <h2 className="text-xl font-bold text-primario">{paquete.nombre}</h2>
      {paquete.descripcion && <p className="mt-2 flex-grow text-sm text-slate-500">{paquete.descripcion}</p>}

      <p className="mt-6 text-4xl font-extrabold text-texto">{formatoMoneda.format(precio)}</p>
      <p className="text-xs text-slate-500">≈ {formatoMoneda.format(precioPorDia)} por día</p>

      <ul className="mt-4 space-y-2 text-sm text-slate-600">
        <li className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-primario-claro" aria-hidden="true" />
          {paquete.duracion_dias} días de publicación
        </li>
        <li className="flex items-center gap-2">
          <Check className="h-4 w-4 text-exito" aria-hidden="true" />
          Revisión del administrador antes de publicar
        </li>
      </ul>

      <button
        type="button"
        onClick={() => onElegir(paquete)}
        className="mt-6 rounded-lg bg-primario px-4 py-2 font-semibold text-white transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primario-claro"
      >
        Elegir {paquete.nombre}
      </button>
    </article>
  );
}

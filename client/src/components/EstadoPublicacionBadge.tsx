import { Check, Clock, CreditCard, X } from 'lucide-react';
import type { EstadoPublicacion } from '../types/publicacion';

const ESTADOS: Record<EstadoPublicacion, { texto: string; clases: string; Icono: typeof Check }> = {
  pendiente_pago: { texto: 'Pendiente de pago', clases: 'bg-slate-100 text-slate-600', Icono: CreditCard },
  pendiente_revision: { texto: 'Pendiente de revisión', clases: 'bg-advertencia/15 text-advertencia', Icono: Clock },
  aprobada: { texto: 'Aprobada', clases: 'bg-exito/15 text-exito', Icono: Check },
  rechazada: { texto: 'Rechazada', clases: 'bg-error/15 text-error', Icono: X },
};

/** Etiqueta con el estado de una publicación (también la usará la bandeja del administrador). */
export default function EstadoPublicacionBadge({ estado }: { estado: EstadoPublicacion }) {
  const { texto, clases, Icono } = ESTADOS[estado];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${clases}`}>
      <Icono className="h-3.5 w-3.5" aria-hidden="true" />
      {texto}
    </span>
  );
}

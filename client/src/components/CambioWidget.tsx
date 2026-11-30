import WidgetCard from './WidgetCard';
import { useCarga } from '../hooks/useCarga';
import { obtenerTipoCambio } from '../services/widgetsService';

const colones = new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 2 });
const fechaHora = new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

/** Widget del tipo de cambio: cuántos colones valen un dólar y un euro. */
export default function CambioWidget() {
  const { datos, cargando, error, recargar } = useCarga(obtenerTipoCambio);

  return (
    <WidgetCard titulo="Tipo de cambio" cargando={cargando} error={error} onReintentar={recargar}>
      {datos && (
        <div>
          <dl className="space-y-1">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-sm text-slate-500">1 dólar (USD)</dt>
              <dd className="text-xl font-extrabold">{colones.format(datos.usd)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-sm text-slate-500">1 euro (EUR)</dt>
              <dd className="text-xl font-extrabold">{colones.format(datos.eur)}</dd>
            </div>
          </dl>
          <p className="mt-2 text-xs text-slate-500">
            Referencial · Actualizado {fechaHora.format(new Date(datos.actualizado))} · Fuente:{' '}
            <a href={datos.fuente_url} target="_blank" rel="noopener noreferrer" className="underline">
              {datos.fuente}
            </a>
          </p>
        </div>
      )}
    </WidgetCard>
  );
}

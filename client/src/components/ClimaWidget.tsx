import WidgetCard from './WidgetCard';
import { useCarga } from '../hooks/useCarga';
import { obtenerClima } from '../services/widgetsService';

/** Widget del clima: temperatura, ícono, descripción y ubicación. */
export default function ClimaWidget() {
  const { datos, cargando, error, recargar } = useCarga(obtenerClima);

  return (
    <WidgetCard titulo="Clima" cargando={cargando} error={error} onReintentar={recargar}>
      {datos && (
        <div className="flex items-center gap-3">
          <img src={datos.icono_url} alt={datos.descripcion} width={64} height={64} className="h-16 w-16" />
          <div>
            <p className="text-3xl font-extrabold">{datos.temperatura} °C</p>
            <p className="text-sm">{datos.descripcion}</p>
            <p className="text-sm text-slate-500">{datos.ubicacion}</p>
            <p className="text-xs text-slate-500">
              Sensación {datos.sensacion} °C · Humedad {datos.humedad} %
            </p>
          </div>
        </div>
      )}
    </WidgetCard>
  );
}

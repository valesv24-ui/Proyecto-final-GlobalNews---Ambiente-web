import ClimaWidget from './ClimaWidget';
import CambioWidget from './CambioWidget';

/**
 * Pila de widgets para la columna izquierda de la página principal.
 * Orden: tipo de cambio y luego clima. Cada widget carga por separado,
 * así que uno puede fallar sin afectar al otro.
 */
export default function WidgetsPanel() {
  return (
    <section aria-label="Información útil" className="flex flex-col gap-4">
      <CambioWidget />
      <ClimaWidget />
    </section>
  );
}

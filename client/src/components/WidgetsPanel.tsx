import ClimaWidget from './ClimaWidget';
import CambioWidget from './CambioWidget';

/**
 * Franja de widgets para la página principal.
 * Uso: <WidgetsPanel /> (cada widget carga por separado, así que uno puede fallar sin afectar al otro).
 */
export default function WidgetsPanel() {
  return (
    <section aria-label="Información útil" className="grid gap-4 sm:grid-cols-2">
      <ClimaWidget />
      <CambioWidget />
    </section>
  );
}

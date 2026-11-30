import { useCallback, useEffect, useState } from 'react';

/**
 * Carga un dato asíncrono y expone su estado (cargando / error / datos) y un botón de reintento.
 * `cargar` debe ser una función estable (definida fuera del componente).
 * Los errores se capturan aquí: nunca se propagan al render ni afectan al resto de la página.
 */
export function useCarga<T>(cargar: () => Promise<T>) {
  const [datos, setDatos] = useState<T | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let cancelado = false;
    cargar()
      .then((respuesta) => {
        if (!cancelado) {
          setDatos(respuesta);
          setError(null);
        }
      })
      .catch((e: unknown) => {
        if (!cancelado) setError(e instanceof Error ? e.message : 'No se pudo cargar la información');
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });
    return () => {
      cancelado = true;
    };
  }, [cargar, intento]);

  const recargar = useCallback(() => {
    setCargando(true);
    setIntento((n) => n + 1);
  }, []);

  return { datos, cargando, error, recargar };
}

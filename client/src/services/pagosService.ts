import type { ResultadoPago } from '../types/pago';

/** Tarjetas de prueba de la pasarela simulada (modo sandbox). */
export const TARJETA_PRUEBA_APROBADA = '4242 4242 4242 4242';
export const TARJETA_PRUEBA_RECHAZADA = '4000 0000 0000 0002';

/**
 * Pasarela de pago SIMULADA: no cobra nada ni envía datos a ningún sitio.
 * - 4000 0000 0000 0002 → pago rechazado.
 * - Cualquier otra tarjeta válida → pago aprobado.
 *
 * TODO (cuando exista el backend): reemplazar por
 *   peticion<{ pago: Pago }>('/pagos', { method: 'POST', body: { publicacionId, ... } })
 * El número de tarjeta nunca debe viajar ni guardarse en nuestro servidor:
 * con una pasarela real se envía solo el token que ella entrega.
 */
export async function procesarPagoSimulado(numeroTarjeta: string): Promise<ResultadoPago> {
  await new Promise((resolver) => setTimeout(resolver, 1500)); // simula la red

  if (numeroTarjeta.replace(/\D/g, '') === TARJETA_PRUEBA_RECHAZADA.replace(/\D/g, '')) {
    return { estado: 'fallido', referencia: null, mensaje: 'La tarjeta fue rechazada. Prueba con otra tarjeta.' };
  }

  const referencia = `SIM-${Date.now().toString(36).toUpperCase()}`;
  return { estado: 'completado', referencia, mensaje: 'Pago aprobado' };
}

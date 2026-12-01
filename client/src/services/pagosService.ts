import { peticion } from './api';
import { crearPublicacion } from './publicacionesService';
import type { Pago, ResultadoPago } from '../types/pago';
import type { EstadoPago } from '../types/publicacion';

/** Tarjetas de prueba de la pasarela simulada (modo sandbox). */
export const TARJETA_PRUEBA_APROBADA = '4242 4242 4242 4242';
export const TARJETA_PRUEBA_RECHAZADA = '4000 0000 0000 0002';

/** La "tarjeta rechazada" se resuelve aquí, en el cliente, sin llamar al servidor. */
export function tarjetaSimuladaRechazada(numero: string): boolean {
  return numero.replace(/\D/g, '') === TARJETA_PRUEBA_RECHAZADA.replace(/\D/g, '');
}

/**
 * Pasarela de pago SIMULADA: no cobra nada. El número de tarjeta nunca viaja
 * al servidor: aquí solo se decide si la tarjeta "pasa" y se informa a la API
 * de que el pago fue aprobado (POST /api/pagos con el id de la publicación).
 *
 * Si la publicación aún no existe en el servidor (se viene del formulario de
 * contenido), primero se crea con POST /publicaciones y luego se paga.
 * Si la publicación ya estaba guardada en "pendiente_pago" (botón "Pagar ahora"),
 * se paga directamente con su id.
 */
export async function procesarPagoSimulado(
  numeroTarjeta: string,
  estado: EstadoPago
): Promise<ResultadoPago> {
  if (tarjetaSimuladaRechazada(numeroTarjeta)) {
    return { estado: 'fallido', referencia: null, mensaje: 'La tarjeta fue rechazada. Prueba con otra tarjeta.' };
  }

  const publicacionId = estado.publicacionId
    ?? (await crearPublicacion(estado.paqueteId, estado.borrador)).id;

  const datos = await peticion<{ pago: Pago }>('/pagos', {
    method: 'POST',
    body: JSON.stringify({ publicacion_id: publicacionId }),
  });

  return {
    estado: 'completado',
    referencia: datos.pago.referencia_transaccion,
    mensaje: 'Pago aprobado',
  };
}

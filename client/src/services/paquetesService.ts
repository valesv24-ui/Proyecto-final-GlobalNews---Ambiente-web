import { paquetesMock } from '../data/paquetesMock';
import type { PaquetePauta } from '../types/paquete';

/**
 * Obtiene los paquetes de pauta disponibles.
 *
 * TODO (cuando exista el endpoint): reemplazar el cuerpo por
 *   const datos = await peticion<{ paquetes: PaquetePauta[] }>('/paquetes');
 *   return datos.paquetes;
 * y importar `peticion` desde './api'. La página no necesita cambios.
 */
export async function obtenerPaquetes(): Promise<PaquetePauta[]> {
  await new Promise((resolver) => setTimeout(resolver, 600)); // simula la red
  return paquetesMock.filter((paquete) => paquete.activo);
}

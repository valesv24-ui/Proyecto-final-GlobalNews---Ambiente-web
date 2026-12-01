import { peticion } from './api';
import type { PaquetePauta } from '../types/paquete';

/** Obtiene los paquetes de pauta activos desde GET /api/paquetes. */
export async function obtenerPaquetes(): Promise<PaquetePauta[]> {
  const datos = await peticion<{ paquetes: PaquetePauta[] }>('/paquetes');
  return datos.paquetes;
}

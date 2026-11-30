import { publicacionesMock } from '../data/publicacionesMock';
import type { Publicacion } from '../types/publicacion';

/**
 * Obtiene las publicaciones del publicitario con sesión iniciada.
 *
 * TODO (cuando exista el endpoint): reemplazar el cuerpo por
 *   const datos = await peticion<{ publicaciones: Publicacion[] }>('/publicaciones/mias');
 *   return datos.publicaciones;
 * y importar `peticion` desde './api'. La página no necesita cambios.
 */
export async function obtenerMisPublicaciones(): Promise<Publicacion[]> {
  await new Promise((resolver) => setTimeout(resolver, 600)); // simula la red
  return [...publicacionesMock].sort((a, b) => b.creado_en.localeCompare(a.creado_en));
}

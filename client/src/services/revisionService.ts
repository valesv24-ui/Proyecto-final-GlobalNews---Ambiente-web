import { peticion } from './api';
import type { DecisionRevision, PublicacionAdmin } from '../types/publicacion';

/**
 * Publicaciones ya pagadas que el administrador puede revisar
 * (GET /api/admin/publicaciones).
 */
export async function obtenerPublicacionesAdmin(): Promise<PublicacionAdmin[]> {
  const datos = await peticion<{ publicaciones: PublicacionAdmin[] }>('/admin/publicaciones');
  return datos.publicaciones;
}

/**
 * Aprueba o rechaza una publicación pendiente de revisión
 * (PATCH /api/admin/publicaciones/:id/revision).
 * El servidor guarda revisado_por y fecha_revision, fija las fechas de difusión
 * al aprobar y responde 409 si la publicación ya fue revisada.
 */
export async function revisarPublicacion(id: number, decision: DecisionRevision): Promise<PublicacionAdmin> {
  const datos = await peticion<{ publicacion: PublicacionAdmin }>(
    `/admin/publicaciones/${id}/revision`,
    { method: 'PATCH', body: JSON.stringify(decision) }
  );
  return datos.publicacion;
}

import { peticion } from './api';
import type { BorradorPublicacion, Publicacion } from '../types/publicacion';

/** Obtiene las publicaciones del publicitario con sesión iniciada (GET /api/publicaciones/mias). */
export async function obtenerMisPublicaciones(): Promise<Publicacion[]> {
  const datos = await peticion<{ publicaciones: Publicacion[] }>('/publicaciones/mias');
  return datos.publicaciones;
}

/**
 * Crea la publicación en el servidor (POST /api/publicaciones).
 * Nace en estado "pendiente_pago": el pago se registra después en /pagos.
 */
export async function crearPublicacion(paqueteId: number, borrador: BorradorPublicacion): Promise<Publicacion> {
  const datos = await peticion<{ publicacion: Publicacion }>('/publicaciones', {
    method: 'POST',
    body: JSON.stringify({
      paquete_id: paqueteId,
      tipo: borrador.tipo,
      titulo: borrador.titulo,
      contenido: borrador.contenido,
      // los campos vacíos viajan como "" y el servidor los convierte en null
      imagen_url: borrador.imagen_url,
      enlace_url: borrador.enlace_url,
    }),
  });
  return datos.publicacion;
}

/** Publicidad aprobada y vigente (GET /api/publicaciones/aprobadas): la columna del Inicio. */
export async function obtenerPublicacionesAprobadas(): Promise<Publicacion[]> {
  const datos = await peticion<{ publicaciones: Publicacion[] }>('/publicaciones/aprobadas');
  return datos.publicaciones;
}

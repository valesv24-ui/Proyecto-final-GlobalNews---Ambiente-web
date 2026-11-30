import { publicacionesAdminMock } from '../data/publicacionesAdminMock';
import type { DecisionRevision, PublicacionAdmin } from '../types/publicacion';

// Copia en memoria para que las decisiones se vean mientras no exista el backend
const almacen: PublicacionAdmin[] = structuredClone(publicacionesAdminMock);

const esperar = (ms: number) => new Promise((resolver) => setTimeout(resolver, ms));

/** "AAAA-MM-DD" en hora local */
function aTexto(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

/**
 * Publicaciones ya pagadas que el administrador puede revisar (pendientes, aprobadas y rechazadas).
 *
 * TODO (cuando exista el endpoint): reemplazar por
 *   const datos = await peticion<{ publicaciones: PublicacionAdmin[] }>('/admin/publicaciones');
 *   return datos.publicaciones;
 */
export async function obtenerPublicacionesAdmin(): Promise<PublicacionAdmin[]> {
  await esperar(600);
  return structuredClone(almacen).sort((a, b) => b.creado_en.localeCompare(a.creado_en));
}

/**
 * Aprueba o rechaza una publicación pendiente de revisión.
 * Al aprobar se fijan las fechas: empieza hoy y dura los días del paquete (inclusive).
 *
 * TODO (cuando exista el endpoint): reemplazar por
 *   peticion<{ publicacion: PublicacionAdmin }>(`/admin/publicaciones/${id}/revision`, { method: 'PATCH', body: decision })
 * El servidor debe guardar revisado_por (admin con sesión) y fecha_revision, y rechazar con 409
 * si la publicación ya no está pendiente.
 */
export async function revisarPublicacion(id: number, decision: DecisionRevision): Promise<PublicacionAdmin> {
  await esperar(500);
  const publicacion = almacen.find((p) => p.id === id);
  if (!publicacion) throw new Error('La publicación no existe');
  if (publicacion.estado !== 'pendiente_revision') throw new Error('Esta publicación ya fue revisada');

  if (decision.resultado === 'aprobada') {
    const inicio = new Date();
    const fin = new Date(inicio);
    fin.setDate(fin.getDate() + publicacion.paquete_duracion_dias - 1);
    publicacion.estado = 'aprobada';
    publicacion.fecha_inicio = aTexto(inicio);
    publicacion.fecha_fin = aTexto(fin);
    publicacion.motivo_rechazo = null;
  } else {
    publicacion.estado = 'rechazada';
    publicacion.motivo_rechazo = decision.motivo;
    publicacion.fecha_inicio = null;
    publicacion.fecha_fin = null;
  }
  return structuredClone(publicacion);
}

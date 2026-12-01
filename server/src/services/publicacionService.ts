import { publicacionModel } from '../models/publicacionModel.js';
import type { TipoPublicacion } from '../types/publicidad.js';
import { paqueteModel } from '../models/paqueteModel.js';
import { ErrorConflicto, ErrorNoEncontrado, ErrorSolicitud } from '../utils/errores.js';
import type { DecisionRevision } from '../validators/publicacionValidator.js';

/** "AAAA-MM-DD" en hora local (formato que espera la columna DATE) */
function aTexto(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

export const publicacionService = {
  /**
   * El publicitario crea la publicación tras escribir su contenido.
   * Siempre nace como "pendiente_pago": solo el pago la hace avanzar.
   */
  async crear(usuarioId: number, datos: {
    paquete_id: number;
    tipo: TipoPublicacion;
    titulo: string;
    contenido: string;
    imagen_url?: string;
    enlace_url?: string;
  }) {
    const paquete = await paqueteModel.buscarPorId(datos.paquete_id);
    if (!paquete || !paquete.activo) {
      throw new ErrorSolicitud('El paquete seleccionado no existe o ya no está disponible');
    }

    const id = await publicacionModel.crear({
      usuarioId,
      paqueteId: datos.paquete_id,
      tipo: datos.tipo,
      titulo: datos.titulo,
      contenido: datos.contenido,
      imagenUrl: datos.imagen_url ?? null,
      enlaceUrl: datos.enlace_url ?? null,
    });
    return publicacionModel.buscarPorId(id);
  },

  async listarMias(usuarioId: number) {
    return publicacionModel.listarPorUsuario(usuarioId);
  },

  /** Publicidad aprobada y vigente: es la que se muestra en el sitio */
  async listarAprobadas() {
    return publicacionModel.listarAprobadasVigentes();
  },

  async listarParaAdmin() {
    return publicacionModel.listarParaAdmin();
  },

  /**
   * Decisión del administrador sobre una publicación pendiente de revisión.
   * Al aprobar se fijan las fechas de difusión: desde hoy, por la duración del paquete.
   * Si ya fue revisada, responde 409 para que no se pise una decisión anterior.
   */
  async revisar(id: number, decision: DecisionRevision, adminId: number) {
    const publicacion = await publicacionModel.buscarParaAdmin(id);
    if (!publicacion) throw new ErrorNoEncontrado('La publicación no existe');
    if (publicacion.estado !== 'pendiente_revision') {
      throw new ErrorConflicto('Esta publicación ya fue revisada');
    }

    if (decision.resultado === 'aprobada') {
      const inicio = new Date();
      const fin = new Date(inicio);
      fin.setDate(fin.getDate() + publicacion.paquete_duracion_dias - 1);
      await publicacionModel.registrarRevision({
        id,
        estado: 'aprobada',
        motivo: null,
        revisadoPor: adminId,
        fechaInicio: aTexto(inicio),
        fechaFin: aTexto(fin),
      });
    } else {
      await publicacionModel.registrarRevision({
        id,
        estado: 'rechazada',
        motivo: decision.motivo ?? null,
        revisadoPor: adminId,
        fechaInicio: null,
        fechaFin: null,
      });
    }
    return publicacionModel.buscarParaAdmin(id);
  },
};

// Tipos de las publicaciones publicitarias (reflejan publicaciones_publicitarias del servidor)

export type TipoPublicacion = 'ficha_negocio' | 'anuncio_producto' | 'publirreportaje';

/** Contenido que escribe el publicitario antes de pagar (aún no existe en la base de datos). */
export interface BorradorPublicacion {
  tipo: TipoPublicacion;
  titulo: string;
  contenido: string;
  /** Opcional: dirección de la imagen del anuncio */
  imagen_url: string;
  /** Opcional: enlace al sitio del anunciante */
  enlace_url: string;
}

/** Lo que recibe la pantalla de pago al terminar el formulario de contenido. */
export interface EstadoPago {
  paqueteId: number;
  borrador: BorradorPublicacion;
  /**
   * Id de una publicación ya guardada en "pendiente_pago" (botón "Pagar ahora").
   * Si no viene, la pantalla de pago la crea antes de registrar el pago.
   */
  publicacionId?: number;
}

export type EstadoPublicacion = 'pendiente_pago' | 'pendiente_revision' | 'aprobada' | 'rechazada';

export const NOMBRES_TIPO: Record<TipoPublicacion, string> = {
  ficha_negocio: 'Ficha de negocio',
  anuncio_producto: 'Anuncio de producto',
  publirreportaje: 'Publirreportaje',
};

/** Publicación tal como la devolverá la API (publicaciones_publicitarias + nombre del paquete). */
export interface Publicacion {
  id: number;
  paquete_id: number;
  paquete_nombre: string;
  tipo: TipoPublicacion;
  titulo: string;
  contenido: string;
  imagen_url: string | null;
  enlace_url: string | null;
  estado: EstadoPublicacion;
  /** Solo cuando el administrador la rechazó */
  motivo_rechazo: string | null;
  /** Fechas (AAAA-MM-DD) en que se muestra, definidas al aprobarla */
  fecha_inicio: string | null;
  fecha_fin: string | null;
  creado_en: string;
}

/** Publicación vista por el administrador: incluye quién la envió y cuánto dura su paquete. */
export interface PublicacionAdmin extends Publicacion {
  anunciante_nombre: string;
  anunciante_correo: string;
  paquete_duracion_dias: number;
}

/** Decisión del administrador sobre una publicación pendiente de revisión. */
export type DecisionRevision =
  | { resultado: 'aprobada' }
  | { resultado: 'rechazada'; motivo: string };

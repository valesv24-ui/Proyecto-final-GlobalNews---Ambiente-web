// Tipos del módulo de publicidad: paquetes de pauta, publicaciones y pagos.
// Reflejan las columnas que devuelve la base de datos (los NUMERIC llegan como texto).

export type TipoPublicacion = 'ficha_negocio' | 'anuncio_producto' | 'publirreportaje';
export type EstadoPublicacion = 'pendiente_pago' | 'pendiente_revision' | 'aprobada' | 'rechazada';

/** Fila devuelta a los clientes: publicación + nombre del paquete (fechas como texto AAAA-MM-DD) */
export interface PublicacionFila {
  id: number;
  paquete_id: number;
  paquete_nombre: string;
  tipo: TipoPublicacion;
  titulo: string;
  contenido: string;
  imagen_url: string | null;
  enlace_url: string | null;
  estado: EstadoPublicacion;
  motivo_rechazo: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  creado_en: Date;
}

/** Como PublicacionFila pero con los datos que ve el administrador en la bandeja */
export interface PublicacionAdminFila extends PublicacionFila {
  anunciante_nombre: string;
  anunciante_correo: string;
  paquete_duracion_dias: number;
}

/** Fila de paquetes_pauta. El precio llega como texto porque pg devuelve NUMERIC así. */
export interface PaquetePauta {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: string;
  duracion_dias: number;
  activo: boolean;
}

/** Fila de la tabla pagos (el monto NUMERIC llega como texto desde pg) */
export interface PagoFila {
  id: number;
  publicacion_id: number;
  monto: string;
  metodo: string;
  estado: 'pendiente' | 'completado' | 'fallido';
  referencia_transaccion: string | null;
  creado_en: Date;
}

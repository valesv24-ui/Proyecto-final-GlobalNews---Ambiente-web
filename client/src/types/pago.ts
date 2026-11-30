// Tipos de pagos (reflejan la tabla pagos del servidor)

export type EstadoPagoRegistro = 'pendiente' | 'completado' | 'fallido';

export interface Pago {
  id: number;
  publicacion_id: number;
  monto: string;
  metodo: string;
  estado: EstadoPagoRegistro;
  referencia_transaccion: string | null;
}

/** Resultado que devuelve la pasarela simulada. */
export interface ResultadoPago {
  estado: Exclude<EstadoPagoRegistro, 'pendiente'>;
  referencia: string | null;
  mensaje: string;
}

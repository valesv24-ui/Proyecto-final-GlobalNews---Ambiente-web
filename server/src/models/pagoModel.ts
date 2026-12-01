import type { PoolClient } from 'pg';
import pool from '../config/db.js';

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

export const pagoModel = {
  /**
   * Registra el pago y pasa la publicación a "pendiente_revision".
   * Recibe el cliente de la transacción: las dos escrituras deben
   * aplicar juntas o ninguna (si el UPDATE falla, el pago se deshace).
   */
  async confirmarPagoEnTransaccion(client: PoolClient, params: {
    publicacionId: number;
    usuarioId: number;
    monto: string;
    referencia: string;
  }): Promise<PagoFila> {
    const res = await client.query(
      `INSERT INTO pagos (publicacion_id, usuario_id, monto, metodo, estado, referencia_transaccion)
       VALUES ($1, $2, $3, 'tarjeta', 'completado', $4)
       RETURNING id, publicacion_id, monto, metodo, estado, referencia_transaccion, creado_en`,
      [params.publicacionId, params.usuarioId, params.monto, params.referencia]
    );
    await client.query(
      `UPDATE publicaciones_publicitarias SET estado = 'pendiente_revision' WHERE id = $1`,
      [params.publicacionId]
    );
    return res.rows[0];
  },

  async buscarPorPublicacion(publicacionId: number): Promise<PagoFila | null> {
    const res = await pool.query('SELECT * FROM pagos WHERE publicacion_id = $1', [publicacionId]);
    return res.rows[0] || null;
  },
};

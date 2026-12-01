import pool from '../config/db.js';
import { pagoModel } from '../models/pagoModel.js';
import { AppError, ErrorConflicto, ErrorNoEncontrado, ErrorProhibido } from '../utils/errores.js';

/**
 * Pasarela SIMULADA: no se conecta a ningún banco ni cobra de verdad.
 * Registra el pago en la tabla "pagos" y pasa la publicación a
 * "pendiente_revision". El número de tarjeta nunca llega aquí:
 * la validación de la tarjeta se hace en el cliente y aquí solo se
 * recibe "el pago fue aprobado" para una publicación propia y pendiente.
 */
export const pagoService = {
  async confirmarPago(usuarioId: number, publicacionId: number) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // FOR UPDATE evita que dos clics rápidos paguen la misma publicación dos veces
      const res = await client.query(
        'SELECT id, usuario_id, paquete_id, estado FROM publicaciones_publicitarias WHERE id = $1 FOR UPDATE',
        [publicacionId]
      );
      const publicacion = res.rows[0];
      if (!publicacion) throw new ErrorNoEncontrado('La publicación no existe');
      if (publicacion.usuario_id !== usuarioId) {
        throw new ErrorProhibido('Esta publicación no le pertenece');
      }
      if (publicacion.estado !== 'pendiente_pago') {
        throw new ErrorConflicto('La publicación ya fue pagada o no está pendiente de pago');
      }

      const paquete = (await client.query('SELECT precio FROM paquetes_pauta WHERE id = $1', [publicacion.paquete_id])).rows[0];
      if (!paquete) throw new AppError(500, 'El paquete de la publicación ya no existe');

      const referencia = `SIM-${Date.now().toString(36).toUpperCase()}`;
      const pago = await pagoModel.confirmarPagoEnTransaccion(client, {
        publicacionId,
        usuarioId,
        monto: paquete.precio,
        referencia,
      });

      await client.query('COMMIT');
      return pago;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },
};

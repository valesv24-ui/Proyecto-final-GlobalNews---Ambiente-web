import pool from '../config/db.js';
import type { PaquetePauta } from '../types/publicidad.js';

const CAMPOS = 'id, nombre, descripcion, precio, duracion_dias, activo';

export const paqueteModel = {
  async listarActivos(): Promise<PaquetePauta[]> {
    const res = await pool.query(
      `SELECT ${CAMPOS} FROM paquetes_pauta WHERE activo ORDER BY precio ASC`
    );
    return res.rows;
  },

  async buscarPorId(id: number): Promise<PaquetePauta | null> {
    const res = await pool.query(`SELECT ${CAMPOS} FROM paquetes_pauta WHERE id = $1`, [id]);
    return res.rows[0] || null;
  },
};

import pool from '../config/db.js';

/** Fila de paquetes_pauta. El precio llega como texto porque pg devuelve NUMERIC así. */
export interface PaquetePauta {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: string;
  duracion_dias: number;
  activo: boolean;
}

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

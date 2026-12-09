import pool from '../config/db.js';
import { PoolClient } from 'pg';
import type { Categoria } from '../types/categoria.js';
import { ErrorNoEncontrado } from '../utils/errores.js';

export const categoriaModel = {
  async listarTodo(): Promise<Categoria[]> {
    const res = await pool.query('SELECT * FROM categorias ORDER BY nombre ASC');
    return res.rows;
  },

  async buscarPorId(id: number): Promise<Categoria | null> {
    const res = await pool.query('SELECT * FROM categorias WHERE id = $1', [id]);
    return res.rows[0] || null;
  },

  async crear(datos: Omit<Categoria, 'id' | 'creado_en'>): Promise<Categoria> {
    const { nombre, descripcion } = datos;
    const res = await pool.query(
      'INSERT INTO categorias (nombre, descripcion) VALUES ($1, $2) RETURNING *',
      [nombre, descripcion]
    );
    return res.rows[0];
  },

  async actualizar(id: number, datos: Partial<Categoria>): Promise<Categoria> {
    const { nombre, descripcion } = datos;
    const res = await pool.query(
      'UPDATE categorias SET nombre = $1, descripcion = $2 WHERE id = $3 RETURNING *',
      [nombre, descripcion, id]
    );
    // Error propio -> el manejador central responde 404 (antes devolvía undefined y el controlador respondía ok:true vacío)
    if (res.rowCount === 0) throw new ErrorNoEncontrado('Categoría no encontrada');
    return res.rows[0];
  },

  async eliminar(id: number): Promise<void> {
    const res = await pool.query('DELETE FROM categorias WHERE id = $1', [id]);
    // Igual que en actualizar: sin filas afectadas -> 404 desde el manejador central
    if (res.rowCount === 0) throw new ErrorNoEncontrado('Categoría no encontrada');
  },

  async crearConTransaccion(datos: Omit<Categoria, 'id' | 'creado_en'>, client?: PoolClient): Promise<Categoria> {
    const db = client || pool;
    const { nombre, descripcion } = datos;
    const res = await db.query(
      'INSERT INTO categorias (nombre, descripcion) VALUES ($1, $2) RETURNING *',
      [nombre, descripcion]
    );
    return res.rows[0];
  }
};

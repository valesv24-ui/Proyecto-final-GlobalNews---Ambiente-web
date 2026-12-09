import pool from '../config/db.js';
import type { PoolClient } from 'pg';
import type { Noticia, DatosNuevaNoticia, DatosActualizarNoticia } from '../types/noticia.js';
import { ErrorNoEncontrado } from '../utils/errores.js';

export const noticiaModel = {
  /**
   * Busca o crea palabras clave por nombre (tabla palabras_clave, nombre UNIQUE)
   * y devuelve sus IDs. Se ejecuta dentro de la misma transacción de la noticia.
   */
  async resolverPalabrasClave(
    client: PoolClient,
    nombres?: string[],
  ): Promise<number[]> {
    if (!nombres || nombres.length === 0) return [];
    const ids: number[] = [];
    for (const nombre of nombres) {
      const r = await client.query(
        `INSERT INTO palabras_clave (nombre)
         VALUES ($1)
         ON CONFLICT (nombre) DO UPDATE SET nombre = EXCLUDED.nombre
         RETURNING id`,
        [nombre],
      );
      ids.push(r.rows[0].id);
    }
    return ids;
  },

  async listar(filtro: { categoriaId?: number, busqueda?: string } = {}): Promise<Noticia[]> {
    let query = `
      SELECT n.*, json_build_object('id', c.id, 'nombre', c.nombre) as categoria,
             COALESCE(array_agg(pw.nombre ORDER BY pw.nombre)
                      FILTER (WHERE pw.id IS NOT NULL), '{}') as palabras_clave
      FROM noticias n
      JOIN categorias c ON n.categoria_id = c.id
      LEFT JOIN noticia_palabra_clave npc ON npc.noticia_id = n.id
      LEFT JOIN palabras_clave pw ON pw.id = npc.palabra_clave_id
    `;
    const params: (string | number)[] = [];

    const condiciones: string[] = [];
    if (filtro.categoriaId) {
      params.push(filtro.categoriaId);
      condiciones.push(`n.categoria_id = $${params.length}`);
    }
    if (filtro.busqueda) {
      params.push(`%${filtro.busqueda}%`);
      const p = `$${params.length}`;
      condiciones.push(`(n.titulo ILIKE ${p} OR n.contenido ILIKE ${p} OR EXISTS (
        SELECT 1 FROM noticia_palabra_clave x JOIN palabras_clave y ON y.id = x.palabra_clave_id
        WHERE x.noticia_id = n.id AND y.nombre ILIKE ${p}))`);
    }
    if (condiciones.length) query += ` WHERE ${condiciones.join(' AND ')}`;

      query += ` GROUP BY n.id, c.id, c.nombre ORDER BY n.creado_en DESC`;

      const res = await pool.query(query, params);
      return res.rows;
    },

  async buscarPorId(id: number): Promise<Noticia | null> {
    const res = await pool.query(
      `SELECT n.*,
              json_build_object('id', c.id, 'nombre', c.nombre) as categoria,
              COALESCE(array_agg(pw.nombre ORDER BY pw.nombre)
                       FILTER (WHERE pw.id IS NOT NULL), '{}') as palabras_clave
       FROM noticias n
       JOIN categorias c ON n.categoria_id = c.id
       LEFT JOIN noticia_palabra_clave npc ON npc.noticia_id = n.id
       LEFT JOIN palabras_clave pw ON pw.id = npc.palabra_clave_id
       WHERE n.id = $1
       GROUP BY n.id, c.id, c.nombre`,
      [id],
    );
    return res.rows[0] || null;
  },

  async crear(datos: DatosNuevaNoticia, palabrasClaveNombres?: string[]): Promise<Noticia> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      const { 
        titulo, resumen, contenido, imagen_url, categoria_id, 
        autor_id, ubicacion_nombre, latitud, longitud 
      } = datos;

      const res = await client.query(
        `INSERT INTO noticias (
          titulo, resumen, contenido, imagen_url, categoria_id, 
          autor_id, ubicacion_nombre, latitud, longitud
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
        [titulo, resumen, contenido, imagen_url, categoria_id, autor_id, ubicacion_nombre, latitud, longitud]
      );

      const nuevaNoticia = res.rows[0];

      const palabrasClaveIds = await this.resolverPalabrasClave(client, palabrasClaveNombres);
      for (const pkId of palabrasClaveIds) {
        await client.query(
          'INSERT INTO noticia_palabra_clave (noticia_id, palabra_clave_id) VALUES ($1, $2)',
          [nuevaNoticia.id, pkId]
        );
      }

      nuevaNoticia.palabras_clave = palabrasClaveNombres ?? [];

      await client.query('COMMIT');
      return nuevaNoticia;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  async actualizar(id: number, datos: DatosActualizarNoticia, palabrasClaveNombres?: string[]): Promise<Noticia> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const { 
        titulo, resumen, contenido, imagen_url, categoria_id, 
        autor_id, ubicacion_nombre, latitud, longitud, publicada 
      } = datos;

      // Actualizar noticia
      const res = await client.query(
        `UPDATE noticias SET 
          titulo = COALESCE($1, titulo),
          resumen = COALESCE($2, resumen),
          contenido = COALESCE($3, contenido),
          imagen_url = COALESCE($4, imagen_url),
          categoria_id = COALESCE($5, categoria_id),
          autor_id = COALESCE($6, autor_id),
          ubicacion_nombre = COALESCE($7, ubicacion_nombre),
          latitud = COALESCE($8, latitud),
          longitud = COALESCE($9, longitud),
          publicada = COALESCE($10, publicada),
          actualizado_en = NOW()
        WHERE id = $11 RETURNING *`,
        [
          titulo, resumen, contenido, imagen_url, categoria_id, 
          autor_id, ubicacion_nombre, latitud, longitud, publicada, id
        ]
      );

      // Error propio -> el manejador central responde 404 (antes era un Error plano -> 500)
      if (res.rowCount === 0) throw new ErrorNoEncontrado('Noticia no encontrada');

      // Actualizar palabras clave (borrar anteriores y poner nuevas)
      if (palabrasClaveNombres) {
        await client.query('DELETE FROM noticia_palabra_clave WHERE noticia_id = $1', [id]);
        const palabrasClaveIds = await this.resolverPalabrasClave(client, palabrasClaveNombres);
        for (const pkId of palabrasClaveIds) {
          await client.query(
            'INSERT INTO noticia_palabra_clave (noticia_id, palabra_clave_id) VALUES ($1, $2)',
            [id, pkId]
          );
        }
      }

      await client.query('COMMIT');
      const noticia = res.rows[0];
      if (palabrasClaveNombres) noticia.palabras_clave = palabrasClaveNombres;
      return noticia;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  async eliminar(id: number): Promise<void> {
    const res = await pool.query('DELETE FROM noticias WHERE id = $1', [id]);
    // Borrar algo que no existe es un 404, no un 204 ficticio
    if (res.rowCount === 0) throw new ErrorNoEncontrado('Noticia no encontrada');
  }
};

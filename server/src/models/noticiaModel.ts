import pool from '../config/db.js';

export interface Noticia {
  id: number;
  titulo: string;
  resumen?: string;
  contenido: string;
  imagen_url: string;
  categoria_id: number;
  autor_id: number | null;
  ubicacion_nombre?: string;
  latitud?: number;
  longitud?: number;
  publicada: boolean;
  creado_en: Date;
  actualizado_en: Date;
  // Para cuando se trae con relaciones
  categoria?: any;
  palabras_clave?: string[];
}

export const noticiaModel = {
  async listar(filtro: { categoriaId?: number, busqueda?: string } = {}): Promise<Noticia[]> {
    let query = `
      SELECT n.*, c.nombre as categoria_nombre 
      FROM noticias n
      JOIN categorias c ON n.categoria_id = c.id
    `;
    const params: any[] = [];
    
    if (filtro.categoriaId) {
      params.push(filtro.categoriaId);
      query += ` WHERE n.categoria_id = $${params.length}`;
    }

    if (filtro.busqueda) {
      const term = `%${filtro.busqueda}%`;
      params.push(term);
      // Usamos el índice GIN de texto si está disponible
      query += ` AND (n.titulo ILIKE $${params.length} OR n.contenido ILIKE $${params.length})`;
    }

    query += ` ORDER BY n.creado_en DESC`;

    const res = await pool.query(query, params);
    return res.rows;
  },

  async buscarPorId(id: number): Promise<Noticia | null> {
    const res = await pool.query('SELECT * FROM noticias WHERE id = $1', [id]);
    return res.rows[0] || null;
  },

  async crear(datos: Noticia, palabras_claveIds?: number[]): Promise<Noticia> {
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

      if (palabras_claveIds && palabras_claveIds.length > 0) {
        for (const pkId of palabras_claveIds) {
          await client.query(
            'INSERT INTO noticia_palabra_clave (noticia_id, palabra_clave_id) VALUES ($1, $2)',
            [nuevaNoticia.id, pkId]
          );
        }
      }

      await client.query('COMMIT');
      return nuevaNoticia;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  async actualizar(id: number, datos: Partial<Noticia>, palabras_claveIds?: number[]): Promise<Noticia> {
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

      if (res.rowCount === 0) throw new Error('Noticia no encontrada');

      // Actualizar palabras clave (borrar anteriores y poner nuevas)
      if (palabras_claveIds) {
        await client.query('DELETE FROM noticia_palabra_clave WHERE noticia_id = $1', [id]);
        for (const pkId of palabras_claveIds) {
          await client.query(
            'INSERT INTO noticia_palabra_clave (noticia_id, palabra_clave_id) VALUES ($1, $2)',
            [id, pkId]
          );
        }
      }

      await client.query('COMMIT');
      return res.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  },

  async eliminar(id: number): Promise<void> {
    await pool.query('DELETE FROM noticias WHERE id = $1', [id]);
  }
};

import pool from '../config/db.js';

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

const SELECT_BASE = `
  SELECT p.id, p.paquete_id, pa.nombre AS paquete_nombre, p.tipo, p.titulo, p.contenido,
         p.imagen_url, p.enlace_url, p.estado, p.motivo_rechazo,
         to_char(p.fecha_inicio, 'YYYY-MM-DD') AS fecha_inicio,
         to_char(p.fecha_fin, 'YYYY-MM-DD') AS fecha_fin,
         p.creado_en
  FROM publicaciones_publicitarias p
  JOIN paquetes_pauta pa ON pa.id = p.paquete_id
`;

const SELECT_ADMIN = `
  SELECT p.id, p.paquete_id, pa.nombre AS paquete_nombre, p.tipo, p.titulo, p.contenido,
         p.imagen_url, p.enlace_url, p.estado, p.motivo_rechazo,
         to_char(p.fecha_inicio, 'YYYY-MM-DD') AS fecha_inicio,
         to_char(p.fecha_fin, 'YYYY-MM-DD') AS fecha_fin,
         p.creado_en,
         u.nombre AS anunciante_nombre, u.correo AS anunciante_correo,
         pa.duracion_dias AS paquete_duracion_dias
  FROM publicaciones_publicitarias p
  JOIN paquetes_pauta pa ON pa.id = p.paquete_id
  JOIN usuarios u ON u.id = p.usuario_id
`;

export const publicacionModel = {
  async crear(datos: {
    usuarioId: number;
    paqueteId: number;
    tipo: TipoPublicacion;
    titulo: string;
    contenido: string;
    imagenUrl: string | null;
    enlaceUrl: string | null;
  }): Promise<number> {
    const res = await pool.query(
      `INSERT INTO publicaciones_publicitarias
         (usuario_id, paquete_id, tipo, titulo, contenido, imagen_url, enlace_url, estado)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'pendiente_pago')
       RETURNING id`,
      [datos.usuarioId, datos.paqueteId, datos.tipo, datos.titulo, datos.contenido, datos.imagenUrl, datos.enlaceUrl]
    );
    return res.rows[0].id;
  },

  async buscarPorId(id: number): Promise<PublicacionFila | null> {
    const res = await pool.query(`${SELECT_BASE} WHERE p.id = $1`, [id]);
    return res.rows[0] || null;
  },

  /** Fila mínima para comprobar propiedad y estado (sin JOIN, para transacciones) */
  async buscarCruda(id: number): Promise<{ id: number; usuario_id: number; paquete_id: number; estado: EstadoPublicacion } | null> {
    const res = await pool.query(
      'SELECT id, usuario_id, paquete_id, estado FROM publicaciones_publicitarias WHERE id = $1',
      [id]
    );
    return res.rows[0] || null;
  },

  async listarPorUsuario(usuarioId: number): Promise<PublicacionFila[]> {
    const res = await pool.query(`${SELECT_BASE} WHERE p.usuario_id = $1 ORDER BY p.creado_en DESC`, [usuarioId]);
    return res.rows;
  },

  /** Aprobadas y dentro de su ventana de vigencia: es lo que se muestra en el sitio */
  async listarAprobadasVigentes(): Promise<PublicacionFila[]> {
    const res = await pool.query(
      `${SELECT_BASE}
       WHERE p.estado = 'aprobada'
         AND p.fecha_inicio <= CURRENT_DATE
         AND p.fecha_fin >= CURRENT_DATE
       ORDER BY p.fecha_fin ASC`,
    );
    return res.rows;
  },

  /** Bandeja del administrador: todo lo ya pagado (pendiente, aprobada o rechazada) */
  async listarParaAdmin(): Promise<PublicacionAdminFila[]> {
    const res = await pool.query(
      `${SELECT_ADMIN} WHERE p.estado <> 'pendiente_pago' ORDER BY p.creado_en DESC`
    );
    return res.rows;
  },

  async buscarParaAdmin(id: number): Promise<PublicacionAdminFila | null> {
    const res = await pool.query(`${SELECT_ADMIN} WHERE p.id = $1`, [id]);
    return res.rows[0] || null;
  },

  /** Decisión del administrador: aprueba (con fechas de difusión) o rechaza (con motivo) */
  async registrarRevision(params: {
    id: number;
    estado: 'aprobada' | 'rechazada';
    motivo: string | null;
    revisadoPor: number;
    fechaInicio: string | null;
    fechaFin: string | null;
  }): Promise<void> {
    await pool.query(
      `UPDATE publicaciones_publicitarias
       SET estado = $1, motivo_rechazo = $2, revisado_por = $3,
           fecha_revision = NOW(), fecha_inicio = $4, fecha_fin = $5
       WHERE id = $6`,
      [params.estado, params.motivo, params.revisadoPor, params.fechaInicio, params.fechaFin, params.id]
    );
  },
};

/**
 * Fila de la tabla noticias tal como la devuelve la base de datos,
 * con las relaciones opcionales que agregan las consultas con JOIN.
 */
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
  // Solo presente cuando la consulta une con categorias
  categoria?: { id: number; nombre: string };
  palabras_clave?: string[];
}

/** Datos para insertar una noticia nueva: el resto lo genera la base de datos */
export type DatosNuevaNoticia = Omit<
  Noticia,
  'id' | 'creado_en' | 'actualizado_en' | 'categoria' | 'palabras_clave' | 'publicada'
>;

/** Columnas editables de una noticia (id, fechas y relaciones no se tocan aquí) */
export type DatosActualizarNoticia = Partial<
  Omit<Noticia, 'id' | 'creado_en' | 'actualizado_en' | 'categoria' | 'palabras_clave'>
>;
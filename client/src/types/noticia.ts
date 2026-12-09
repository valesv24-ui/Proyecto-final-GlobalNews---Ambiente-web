/**
 * Noticia tal como la devuelve la API (las fechas llegan serializadas
 * como cadenas JSON, no como objetos Date).
 */
export interface Noticia {
  id: number;
  titulo: string;
  resumen: string;
  contenido: string;
  imagen_url: string;
  categoria_id: number;
  autor_id?: number;
  ubicacion_nombre?: string;
  latitud?: number;
  longitud?: number;
  publicada: boolean;
  creado_en: string;
  actualizado_en: string;
  /** Categoría incluida por las consultas de listado y detalle */
  categoria?: { id: number; nombre: string };
  palabras_clave?: string[];
}
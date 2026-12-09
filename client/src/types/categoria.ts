/** Categoría tal como la devuelve la API (la fecha llega como cadena JSON) */
export interface Categoria {
  id: number;
  nombre: string;
  descripcion: string;
  creado_en: string;
}
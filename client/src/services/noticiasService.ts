import { peticion } from './api.js';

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
  categoria?: any;
  palabras_clave?: string[];
}

export const noticiasService = {
  async listar(filtro: { categoriaId?: number, busqueda?: string } = {}): Promise<Noticia[]> {
    const query = new URLSearchParams();
    if (filtro.categoriaId) query.set('categoriaId', filtro.categoriaId.toString());
    if (filtro.busqueda) query.set('busqueda', filtro.busqueda);
    
    const params = query.toString() ? `?${query.toString()}` : '';
    return await peticion<Noticia[]>(`/noticias${params}`);
  },

  async obtener(id: number): Promise<Noticia> {
    return await peticion<Noticia>(`/noticias/${id}`);
  },

  async crear(formData: FormData): Promise<Noticia> {
    return await peticion<Noticia>('/noticias', {
      method: 'POST',
      body: formData,
    });
  },

  async actualizar(id: number, formData: FormData): Promise<Noticia> {
    return await peticion<Noticia>(`/noticias/${id}`, {
      method: 'PUT',
      body: formData,
    });
  },

  async eliminar(id: number): Promise<void> {
    await peticion<void>(`/noticias/${id}`, {
      method: 'DELETE',
    });
  }
};

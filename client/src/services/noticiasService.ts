import { peticion } from './api.js';
import type { Noticia } from '../types/noticia.js';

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

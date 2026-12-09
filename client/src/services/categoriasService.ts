import { peticion } from './api.js';
import type { Categoria } from '../types/categoria.js';

export const categoriasService = {
  async listar(): Promise<Categoria[]> {
    return await peticion<Categoria[]>('/categorias');
  },

  async obtener(id: number): Promise<Categoria> {
    return await peticion<Categoria>(`/categorias/${id}`);
  },

  async crear(datos: Omit<Categoria, 'id' | 'creado_en'>): Promise<Categoria> {
    return await peticion<Categoria>('/categorias', {
      method: 'POST',
      body: JSON.stringify(datos),
    });
  },

  async actualizar(id: number, datos: Partial<Categoria>): Promise<Categoria> {
    return await peticion<Categoria>(`/categorias/${id}`, {
      method: 'PUT',
      body: JSON.stringify(datos),
    });
  },

  async eliminar(id: number): Promise<void> {
    await peticion<void>(`/categorias/${id}`, {
      method: 'DELETE',
    });
  }
};

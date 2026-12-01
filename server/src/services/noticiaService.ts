import { noticiaModel, Noticia } from '../models/noticiaModel.js';

export const noticiaService = {
  async getAll(filtro: { categoriaId?: number, busqueda?: string }) {
    return await noticiaModel.listar(filtro);
  },

  async getById(id: number) {
    return await noticiaModel.buscarPorId(id);
  },

  async create(datos: Omit<Noticia, 'id' | 'creado_en' | 'actualizado_en'>, palabrasClaveNombres?: string[]) {
    return await noticiaModel.crear(datos as any, palabrasClaveNombres);
  },

  async update(id: number, datos: Partial<Noticia>, palabrasClaveNombres?: string[]) {
    return await noticiaModel.actualizar(id, datos, palabrasClaveNombres);
  },

  async delete(id: number) {
    return await noticiaModel.eliminar(id);
  }
};

import { noticiaModel } from '../models/noticiaModel.js';
import type { Noticia, DatosNuevaNoticia, DatosActualizarNoticia } from '../types/noticia.js';

export const noticiaService = {
  async getAll(filtro: { categoriaId?: number, busqueda?: string }): Promise<Noticia[]> {
    return await noticiaModel.listar(filtro);
  },

  async getById(id: number): Promise<Noticia | null> {
    return await noticiaModel.buscarPorId(id);
  },

  async create(datos: DatosNuevaNoticia, palabrasClaveNombres?: string[]): Promise<Noticia> {
    return await noticiaModel.crear(datos, palabrasClaveNombres);
  },

  async update(id: number, datos: DatosActualizarNoticia, palabrasClaveNombres?: string[]): Promise<Noticia> {
    return await noticiaModel.actualizar(id, datos, palabrasClaveNombres);
  },

  async delete(id: number): Promise<void> {
    return await noticiaModel.eliminar(id);
  }
};
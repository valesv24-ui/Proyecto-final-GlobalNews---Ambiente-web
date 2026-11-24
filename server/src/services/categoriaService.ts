import { categoriaModel, Categoria } from '../models/categoriaModel.js';

export const categoriaService = {
  async getAll() {
    return await categoriaModel.listarTodo();
  },

  async getById(id: number) {
    return await categoriaModel.buscarPorId(id);
  },

  async create(datos: Omit<Categoria, 'id' | 'creado_en'>) {
    return await categoriaModel.crear(datos);
  },

  async update(id: number, datos: Partial<Categoria>) {
    return await categoriaModel.actualizar(id, datos);
  },

  async delete(id: number) {
    return await categoriaModel.eliminar(id);
  }
};

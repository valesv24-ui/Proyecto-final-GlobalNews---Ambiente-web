import { paqueteModel } from '../models/paqueteModel.js';

export const paqueteService = {
  /** Catálogo de paquetes de pauta activos (los que puede elegir el publicitario) */
  async listarDisponibles() {
    return paqueteModel.listarActivos();
  },
};

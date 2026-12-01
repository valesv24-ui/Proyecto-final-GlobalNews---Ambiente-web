import type { Request, Response } from 'express';
import { paqueteService } from '../services/paqueteService.js';

// GET /api/paquetes - catálogo de paquetes de pauta activos (los ve el publicitario)
export async function listar(_req: Request, res: Response): Promise<void> {
  const paquetes = await paqueteService.listarDisponibles();
  res.json({ ok: true, data: { paquetes } });
}

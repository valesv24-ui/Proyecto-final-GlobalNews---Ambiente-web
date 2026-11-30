import type { Request, Response } from 'express';
import * as widgetsService from '../services/widgetsService.js';

// GET /api/widgets/clima - clima actual (público, lo ve la página principal)
export async function clima(_req: Request, res: Response): Promise<void> {
  const data = await widgetsService.obtenerClima();
  res.json({ ok: true, data });
}

// GET /api/widgets/tipo-cambio - colones por dólar y por euro (público)
export async function tipoCambio(_req: Request, res: Response): Promise<void> {
  const data = await widgetsService.obtenerTipoCambio();
  res.json({ ok: true, data });
}

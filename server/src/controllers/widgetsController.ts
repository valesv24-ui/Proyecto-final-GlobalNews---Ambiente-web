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

// GET /api/widgets/buscar-ubicacion?q=... - geocodificación (solo administrador,
// lo usa el formulario de noticias). La query ya viene validada por el middleware.
export async function buscarUbicacion(req: Request, res: Response): Promise<void> {
  const { q } = req.query as unknown as { q: string };
  const data = await widgetsService.buscarUbicacion(q);
  res.json({ ok: true, data });
}

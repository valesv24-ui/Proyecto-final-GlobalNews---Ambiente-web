import type { Request, Response } from 'express';
import { pagoService } from '../services/pagoService.js';
import type { DatosPagoCrear } from '../validators/pagoValidator.js';
import { ErrorNoAutenticado } from '../utils/errores.js';

// POST /api/pagos - pago SIMULADO: registra el pago y deja la publicación en pendiente_revision
export async function crear(req: Request, res: Response): Promise<void> {
  if (!req.usuario) throw new ErrorNoAutenticado();
  const { publicacion_id } = req.body as DatosPagoCrear;
  const pago = await pagoService.confirmarPago(req.usuario.id, publicacion_id);
  res.status(201).json({ ok: true, data: { pago } });
}

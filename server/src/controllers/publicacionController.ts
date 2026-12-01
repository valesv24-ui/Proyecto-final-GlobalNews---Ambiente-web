import type { Request, Response } from 'express';
import { publicacionService } from '../services/publicacionService.js';
import type { DecisionRevision, DatosPublicacionCrear } from '../validators/publicacionValidator.js';
import { ErrorNoAutenticado } from '../utils/errores.js';

// POST /api/publicaciones - el publicitario crea su publicación (nace en pendiente_pago)
export async function crear(req: Request, res: Response): Promise<void> {
  if (!req.usuario) throw new ErrorNoAutenticado();
  const publicacion = await publicacionService.crear(req.usuario.id, req.body as DatosPublicacionCrear);
  res.status(201).json({ ok: true, data: { publicacion } });
}

// GET /api/publicaciones/mias - publicaciones del publicitario con sesión
export async function mias(req: Request, res: Response): Promise<void> {
  if (!req.usuario) throw new ErrorNoAutenticado();
  const publicaciones = await publicacionService.listarMias(req.usuario.id);
  res.json({ ok: true, data: { publicaciones } });
}

// GET /api/publicaciones/aprobadas - publicidad vigente que se muestra en el sitio (pública)
export async function aprobadas(_req: Request, res: Response): Promise<void> {
  const publicaciones = await publicacionService.listarAprobadas();
  res.json({ ok: true, data: { publicaciones } });
}

// GET /api/admin/publicaciones - bandeja de revisión del administrador
export async function bandejaAdmin(_req: Request, res: Response): Promise<void> {
  const publicaciones = await publicacionService.listarParaAdmin();
  res.json({ ok: true, data: { publicaciones } });
}

// PATCH /api/admin/publicaciones/:id/revision - aprobar o rechazar
export async function revisar(req: Request, res: Response): Promise<void> {
  if (!req.usuario) throw new ErrorNoAutenticado();
  const publicacion = await publicacionService.revisar(
    req.params.id as unknown as number, // ya validado/coercionado por el middleware
    req.body as DecisionRevision,
    req.usuario.id
  );
  res.json({ ok: true, data: { publicacion } });
}

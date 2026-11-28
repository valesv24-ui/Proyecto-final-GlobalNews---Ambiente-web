import { Request, Response, NextFunction } from 'express';
import { categoriaService } from '../services/categoriaService.js';

export const categoriaController = {
  async listar(_req: Request, res: Response, next: NextFunction) {
    try {
      const categorias = await categoriaService.getAll();
      res.json({ ok: true, data: categorias });
    } catch (error) {
      next(error);
    }
  },

  async obtener(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(String(req.params.id));
      if (isNaN(id)) {
        return res.status(400).json({ ok: false, error: { codigo: 400, mensaje: 'ID inválido' } });
      }
      const categoria = await categoriaService.getById(id);
      if (!categoria) {
        return res.status(404).json({ ok: false, error: { codigo: 404, mensaje: 'Categoría no encontrada' } });
      }
      res.json({ ok: true, data: categoria });
    } catch (error) {
      next(error);
    }
  },

  async crear(req: Request, res: Response, next: NextFunction) {
    try {
      const nueva = await categoriaService.create(req.body);
      res.status(201).json({ ok: true, data: nueva });
    } catch (error) {
      next(error);
    }
  },

  async actualizar(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(String(req.params.id));
      if (isNaN(id)) {
        return res.status(400).json({ ok: false, error: { codigo: 400, mensaje: 'ID inválido' } });
      }
      const actualizada = await categoriaService.update(id, req.body);
      res.json({ ok: true, data: actualizada });
    } catch (error) {
      next(error);
    }
  },

  async eliminar(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(String(req.params.id));
      if (isNaN(id)) {
        return res.status(400).json({ ok: false, error: { codigo: 400, mensaje: 'ID inválido' } });
      }
      await categoriaService.delete(id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
};

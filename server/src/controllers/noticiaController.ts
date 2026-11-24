import { Request, Response, NextFunction } from 'express';
import { noticiaService } from '../services/noticiaService.js';

export const noticiaController = {
  async listar(req: Request, res: Response, next: NextFunction) {
    try {
      const all = await noticiaService.getAll({ 
        categoriaId: req.query.categoriaId ? Number(req.query.categoriaId) : undefined,
        busqueda: req.query.busqueda ? String(req.query.busqueda) : undefined
      });

      res.json({ ok: true, data: all });
    } catch (error) {
      next(error);
    }
  },

  async buscar(req: Request, res: Response, next: NextFunction) {
    try {
      const id = parseInt(String(req.params.id));
      if (isNaN(id)) {
        return res.status(400).json({ ok: false, error: { codigo: 400, mensaje: 'ID inválido' } });
      }
      const noticia = await noticiaService.getById(id);
      if (!noticia) {
        return res.status(404).json({ ok: false, error: { codigo: 404, mensaje: 'Noticia no encontrada' } });
      }
      res.json({ ok: true, data: noticia });
    } catch (error) {
      next(error);
    }
  },

  async crear(req: Request, res: Response, next: NextFunction) {
    try {
      // Parsing body and file
      const { 
        titulo, resumen, contenido, categoria_id, 
        autor_id, ubicacion_nombre, latitud, longitud, publica 
      } = req.body;

      // Encontrar palabras clave (IDs) desde el body si vienen como string/array
      let palabras_claveIds: number[] = [];
      if (req.body.palabras_clave) {
        palabras_claveIds = Array.isArray(req.body.palabras_clave) 
          ? req.body.palabras_clave.map(Number)
          : [Number(req.body.palabras_clave)];
      }

      const nuevaNoticia = await noticiaService.create({
        titulo,
        resumen,
        contenido,
        imagen_url: req.file ? `/uploads/${req.file.filename}` : '', // Ruta relativa para la imagen
        categoria_id: Number(categoria_id),
        autor_id: autor_id ? Number(autor_id) : null,
        ubicacion_nombre,
        latitud: latitud ? Number(latitud) : undefined,
        longitud: longitud ? Number(longitud) : undefined,
        publica: publica === 'true'
      } as any, palabras_claveIds);

      res.status(201).json({ ok: true, data: nuevaNoticia });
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

      // Si se sube una nueva imagen
      let nuevaImagenUrl = undefined;
      if (req.file) {
        nuevaImagenUrl = `/uploads/${req.file.filename}`;
      }

      // Parsing body
      const datos: any = {
        titulo: req.body.titulo,
        resumen: req.body.resumen,
        contenido: req.body.contenido,
        categoria_id: req.body.categoria_id ? Number(req.body.categoria_id) : undefined,
        autor_id: req.body.autor_id ? Number(req.body.autor_id) : undefined,
        ubicacion_nombre: req.body.ubicacion_nombre,
        latitud: req.body.latitud ? Number(req.body.latitud) : undefined,
        longitud: req.body.longitud ? Number(req.body.longitud) : undefined,
        publica: req.body.publica === 'true' ? true : undefined,
        imagen_url: nuevaImagenUrl ?? req.body.imagen_url
      };

      let palabras_claveIds: number[] = [];
      if (req.body.palabras_clave) {
        palabras_claveIds = Array.isArray(req.body.palabras_clave) 
          ? req.body.palabras_clave.map(Number)
          : [Number(req.body.palabras_clave)];
      }

      const actualizada = await noticiaService.update(id, datos, palabras_claveIds);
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
      await noticiaService.delete(id);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
};

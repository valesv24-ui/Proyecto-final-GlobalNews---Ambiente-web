import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { noticiaService } from '../services/noticiaService.js';
import { esquemaNoticia } from '../validators/noticiaValidator.js';
import type { DatosNuevaNoticia, DatosActualizarNoticia } from '../types/noticia.js';

/**
 * El cuerpo de las peticiones de creación/edición ya llega validado y con los
 * tipos convertidos (z.coerce) por el middleware validar(), así que se puede
 * tipar directamente con lo que infiere el esquema.
 */
type CuerpoNoticia = z.infer<typeof esquemaNoticia>;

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
      // El body ya llega validado y con tipos convertidos por el middleware validar()
      const cuerpo: CuerpoNoticia = req.body;

      const datos: DatosNuevaNoticia = {
        titulo: cuerpo.titulo,
        resumen: cuerpo.resumen,
        contenido: cuerpo.contenido,
        imagen_url: req.file ? `/uploads/${req.file.filename}` : '', // Ruta relativa para la imagen
        categoria_id: cuerpo.categoria_id,
        // El autor es quien inició sesión (sale del token), no un valor del body
        autor_id: req.usuario?.id ?? null,
        ubicacion_nombre: cuerpo.ubicacion_nombre,
        latitud: cuerpo.latitud,
        longitud: cuerpo.longitud,
      };

      const nuevaNoticia = await noticiaService.create(datos, cuerpo.palabras_clave);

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
      let nuevaImagenUrl: string | undefined;
      if (req.file) {
        nuevaImagenUrl = `/uploads/${req.file.filename}`;
      }

      // El body ya llega validado y con tipos convertidos por el middleware validar()
      const cuerpo: CuerpoNoticia = req.body;

      const datos: DatosActualizarNoticia = {
        titulo: cuerpo.titulo,
        resumen: cuerpo.resumen,
        contenido: cuerpo.contenido,
        imagen_url: nuevaImagenUrl,
        categoria_id: cuerpo.categoria_id,
        // autor_id no se toca: editar una noticia no cambia su autor
        ubicacion_nombre: cuerpo.ubicacion_nombre,
        latitud: cuerpo.latitud,
        longitud: cuerpo.longitud,
        // El esquema lo llama "publica"; la columna de la base de datos es "publicada"
        publicada: cuerpo.publica,
      };

      // Nombres de palabras clave (undefined = no tocar las existentes)
      const palabrasClaveNombres = cuerpo.palabras_clave;

      const actualizada = await noticiaService.update(id, datos, palabrasClaveNombres);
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

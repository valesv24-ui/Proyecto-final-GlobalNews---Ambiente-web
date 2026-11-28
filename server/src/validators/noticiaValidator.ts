import { z } from 'zod';

export const esquemaNoticia = z.object({
  titulo: z.string().min(1, "El título es obligatorio").max(200),
  resumen: z.string().max(400).optional(),
  contenido: z.string().min(10, "El contenido debe tener al menos 10 caracteres"),
  categoria_id: z.coerce.number().int().positive(),
  autor_id: z.coerce.number().int().nonnegative().optional(),
  ubicacion_nombre: z.string().max(150).optional(),
  latitud: z.coerce.number().min(-90).max(90).optional(),
  longitud: z.coerce.number().min(-180).max(180).optional(),
  publica: z.preprocess((val) => val === 'true', z.boolean().optional()),
  // Si vienen como array de IDs
  palabras_clave: z.preprocess((val) => {
    if (Array.isArray(val)) return val.map(Number);
    if (typeof val === 'string') return [Number(val)];
    return [];
  }, z.array(z.number())).optional(),
});

export const esquemaNoticiaId = z.object({
  id: z.coerce.number().int().positive(),
});


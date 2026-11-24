import { z } from 'zod';

export const esquemaCategoria = z.object({
  nombre: z.string().min(1, "El nombre es obligatorio").max(60),
  descripcion: z.string().max(255).optional(),
});

export const esquemaCategoriaId = z.object({
  id: z.coerce.number().int().positive(),
});

export const esquemaCategoriaParams = z.object({
  id: z.coerce.number().int().positive(),
});


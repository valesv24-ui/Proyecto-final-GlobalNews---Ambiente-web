import { z } from 'zod';

/** Cadena vacía -> undefined (para campos opcionales que el formulario manda como "") */
const opcionalVacioAIndefinido = (mensajeUrl: string) =>
  z.preprocess(
    (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
    z.string().trim().url({ message: mensajeUrl }).max(500).optional()
  );

/** POST /api/publicaciones: el publicitario guarda el contenido que escribió */
export const esquemaPublicacionCrear = z.object({
  paquete_id: z.coerce.number().int().positive({ message: 'Seleccione un paquete válido' }),
  tipo: z.enum(['ficha_negocio', 'anuncio_producto', 'publirreportaje'], {
    message: 'El tipo debe ser ficha_negocio, anuncio_producto o publirreportaje',
  }),
  titulo: z.string().trim()
    .min(3, { message: 'El título debe tener al menos 3 caracteres' })
    .max(200, { message: 'El título no puede superar los 200 caracteres' }),
  contenido: z.string().trim()
    .min(20, { message: 'El contenido debe tener al menos 20 caracteres' }),
  imagen_url: opcionalVacioAIndefinido('imagen_url debe ser una dirección válida que empiece con http:// o https://'),
  enlace_url: opcionalVacioAIndefinido('enlace_url debe ser una dirección válida que empiece con http:// o https://'),
});

/** PATCH /api/admin/publicaciones/:id/revision: decisión del administrador */
export const esquemaRevision = z.object({
  resultado: z.enum(['aprobada', 'rechazada'], { message: 'El resultado debe ser aprobada o rechazada' }),
  motivo: z.preprocess(
    (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
    z.string().trim().min(5, { message: 'El motivo debe tener al menos 5 caracteres' }).max(255).optional()
  ),
})
  // Si rechaza, el motivo es obligatorio (el publicitario necesita saber por qué)
  .refine((datos) => datos.resultado !== 'rechazada' || datos.motivo !== undefined, {
    message: 'Indique el motivo del rechazo',
    path: ['motivo'],
  });

/** :id en rutas de publicación */
export const esquemaPublicacionId = z.object({
  id: z.coerce.number().int().positive({ message: 'ID de publicación inválido' }),
});

export type DatosPublicacionCrear = z.infer<typeof esquemaPublicacionCrear>;
export type DecisionRevision = z.infer<typeof esquemaRevision>;

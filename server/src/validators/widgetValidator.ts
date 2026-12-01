import { z } from 'zod';

/** GET /api/widgets/buscar-ubicacion?q=... : texto libre para geocodificar */
export const esquemaGeocodificar = z.object({
  q: z.string().trim()
    .min(3, { message: 'Escriba al menos 3 caracteres para buscar la ubicación' })
    .max(120, { message: 'La búsqueda no puede superar los 120 caracteres' }),
});

import { z } from 'zod';

/** POST /api/pagos: confirma el pago simulado de una publicación propia */
export const esquemaPagoCrear = z.object({
  publicacion_id: z.coerce.number().int().positive({ message: 'publicacion_id debe ser un número positivo' }),
});

export type DatosPagoCrear = z.infer<typeof esquemaPagoCrear>;

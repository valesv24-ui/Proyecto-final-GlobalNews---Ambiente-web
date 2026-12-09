import { z } from 'zod';

/** Convierte cadenas vacías (inputs sin llenar del formulario) en "no enviado" */
const vacioAIndefinido = (val: unknown) => (val === '' ? undefined : val);

/** Coordenada opcional: vacío -> undefined; si viene, debe ser número en rango */
const coordenada = (min: number, max: number) =>
  z.preprocess(
    vacioAIndefinido,
    z.coerce.number().min(min).max(max).optional(),
  );

/**
 * Palabras clave: el formulario envía texto libre separado por comas
 * (ej. "clima, San Carlos"). Se transforma en un arreglo de nombres limpios.
 * También acepta un arreglo de strings (varios campos con el mismo nombre).
 */
const nombresPalabrasClave = z.preprocess((val) => {
  if (val === undefined || val === null) return undefined;
  const trozos = Array.isArray(val)
    ? val.flatMap((v) => String(v).split(','))
    : String(val).split(',');
  return trozos.map((s) => s.trim()).filter((s) => s.length > 0);
}, z.array(z.string().min(1).max(60)).optional());

export const esquemaNoticia = z
  .object({
    titulo: z.string().min(1, "El título es obligatorio").max(200),
    resumen: z.preprocess(vacioAIndefinido, z.string().max(400).optional()),
    contenido: z.string().min(10, "El contenido debe tener al menos 10 caracteres"),
    categoria_id: z.coerce.number().int().positive(),
    // autor_id no se acepta del body: el servidor registra el id del usuario conectado
    ubicacion_nombre: z.preprocess(vacioAIndefinido, z.string().max(150).optional()),
    latitud: coordenada(-90, 90),
    longitud: coordenada(-180, 180),
    // Si no se envía el campo, queda undefined (no false): así un PUT que no
    // manda "publica" no termina despublicando la noticia (COALESCE la conserva)
    publica: z.preprocess(
      (val) => (val === undefined || val === null ? undefined : val === 'true'),
      z.boolean().optional(),
    ),
    // Nombres de palabras clave (se buscan o crean en la tabla palabras_clave)
    palabras_clave: nombresPalabrasClave,
  })
  // La BD exige latitud y longitud juntas (chk_noticias_coordenadas)
  .refine((d) => (d.latitud === undefined) === (d.longitud === undefined), {
    message: 'Debes enviar latitud y longitud juntas, o ninguna',
    path: ['latitud'],
  });

export const esquemaNoticiaId = z.object({
  id: z.coerce.number().int().positive(),
});

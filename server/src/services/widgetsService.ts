import { z } from 'zod';
import { env } from '../config/env.js';
import { AppError } from '../utils/errores.js';
import type { Clima, TipoCambio } from '../types/widgets.js';

/*
 * Servicio de widgets: consulta APIs externas en nombre del frontend.
 * - Open-Meteo y ExchangeRate-API v6 son gratuitas y NO requieren llave.
 * - Los resultados se guardan en memoria unos minutos: así muchos visitantes
 *   no agotan el límite de peticiones del proveedor.
 */

const TIEMPO_LIMITE_MS = 5000;
const TTL_CLIMA_MS = 10 * 60 * 1000;   // 10 minutos
const TTL_CAMBIO_MS = 60 * 60 * 1000;  // 1 hora (el proveedor actualiza una vez al día)

interface EntradaCache<T> {
  valor: T;
  vence: number;
}

const cache = new Map<string, EntradaCache<unknown>>();

/**
 * Devuelve el dato guardado si sigue vigente; si no, lo pide de nuevo.
 * Si el proveedor falla pero hay un dato anterior, se sirve ese:
 * es mejor un dato algo viejo que dejar el widget vacío.
 */
async function conCache<T>(clave: string, ttlMs: number, obtener: () => Promise<T>): Promise<T> {
  const guardado = cache.get(clave) as EntradaCache<T> | undefined;
  if (guardado && guardado.vence > Date.now()) return guardado.valor;

  try {
    const valor = await obtener();
    cache.set(clave, { valor, vence: Date.now() + ttlMs });
    return valor;
  } catch (error) {
    if (guardado) return guardado.valor;
    throw error;
  }
}

/** GET con tiempo límite; cualquier falla se convierte en un 502 con mensaje seguro. */
async function pedirJson(url: string, servicio: string): Promise<unknown> {
  let respuesta: Response;
  try {
    respuesta = await fetch(url, { signal: AbortSignal.timeout(TIEMPO_LIMITE_MS) });
  } catch {
    throw new AppError(502, `No se pudo contactar el servicio de ${servicio}`);
  }

  if (!respuesta.ok) {
    console.error(`[widgets] ${servicio} respondió con código ${respuesta.status}`);
    throw new AppError(502, `El servicio de ${servicio} no está disponible por ahora`);
  }

  try {
    return await respuesta.json();
  } catch {
    throw new AppError(502, `El servicio de ${servicio} devolvió una respuesta inválida`);
  }
}

// ---------------------------------------------------------------------
// Clima (Open-Meteo - gratuito y sin llave)
// ---------------------------------------------------------------------
const esquemaClima = z.object({
  current: z.object({
    temperature_2m: z.number(),
    relative_humidity_2m: z.number(),
    apparent_temperature: z.number(),
    weather_code: z.number().int(),
  }),
});

/**
 * Traducción de los códigos meteorológicos WMO que devuelve Open-Meteo
 * a una descripción en español y un emoji representativo.
 */
const CODIGOS_CIMA: Record<number, { descripcion: string; icono: string }> = {
  0: { descripcion: 'Cielo despejado', icono: '☀️' },
  1: { descripcion: 'Mayormente despejado', icono: '🌤️' },
  2: { descripcion: 'Parcialmente nublado', icono: '⛅' },
  3: { descripcion: 'Nublado', icono: '☁️' },
  45: { descripcion: 'Niebla', icono: '🌫️' },
  48: { descripcion: 'Niebla con escarcha', icono: '🌫️' },
  51: { descripcion: 'Llovizna ligera', icono: '🌦️' },
  53: { descripcion: 'Llovizna moderada', icono: '🌦️' },
  55: { descripcion: 'Llovizna intensa', icono: '🌧️' },
  61: { descripcion: 'Lluvia ligera', icono: '🌧️' },
  63: { descripcion: 'Lluvia moderada', icono: '🌧️' },
  65: { descripcion: 'Lluvia intensa', icono: '🌧️' },
  66: { descripcion: 'Lluvia helada', icono: '🌧️' },
  67: { descripcion: 'Lluvia helada intensa', icono: '🌧️' },
  71: { descripcion: 'Nieve ligera', icono: '❄️' },
  73: { descripcion: 'Nieve moderada', icono: '❄️' },
  75: { descripcion: 'Nieve intensa', icono: '❄️' },
  77: { descripcion: 'Granizo fino', icono: '❄️' },
  80: { descripcion: 'Chubazos ligeros', icono: '🌦️' },
  81: { descripcion: 'Chubazos moderados', icono: '🌧️' },
  82: { descripcion: 'Chubazos fuertes', icono: '⛈️' },
  85: { descripcion: 'Chubazos de nieve', icono: '🌨️' },
  86: { descripcion: 'Chubazos de nieve fuertes', icono: '🌨️' },
  95: { descripcion: 'Tormenta eléctrica', icono: '⛈️' },
  96: { descripcion: 'Tormenta con granizo', icono: '⛈️' },
  99: { descripcion: 'Tormenta con granizo fuerte', icono: '⛈️' },
};

export async function obtenerClima(): Promise<Clima> {
  return conCache('clima', TTL_CLIMA_MS, async () => {
    const parametros = new URLSearchParams({
      latitude: String(env.widgets.latitud),
      longitude: String(env.widgets.longitud),
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code',
      timezone: 'America/Costa_Rica',
    });
    const datos = await pedirJson(`https://api.open-meteo.com/v1/forecast?${parametros}`, 'clima');

    const resultado = esquemaClima.safeParse(datos);
    if (!resultado.success) {
      console.error('[widgets] La respuesta del clima no tiene el formato esperado');
      throw new AppError(502, 'El servicio de clima devolvió una respuesta inválida');
    }

    const actual = CODIGOS_CIMA[resultado.data.current.weather_code]
      ?? { descripcion: 'Condiciones desconocidas', icono: '🌡️' };

    return {
      ubicacion: env.widgets.ubicacion,
      temperatura: Math.round(resultado.data.current.temperature_2m),
      sensacion: Math.round(resultado.data.current.apparent_temperature),
      humedad: Math.round(resultado.data.current.relative_humidity_2m),
      descripcion: actual.descripcion,
      icono: actual.icono,
      actualizado: new Date().toISOString(),
    };
  });
}

// ---------------------------------------------------------------------
// Tipo de cambio (ExchangeRate-API, acceso abierto - sin llave)
// ---------------------------------------------------------------------
const esquemaCambio = z.object({
  result: z.literal('success'),
  rates: z.record(z.string(), z.number()),
  time_last_update_unix: z.number().optional(),
});

export async function obtenerTipoCambio(): Promise<TipoCambio> {
  return conCache('cambio', TTL_CAMBIO_MS, async () => {
    const datos = await pedirJson('https://open.er-api.com/v6/latest/USD', 'tipo de cambio');

    const resultado = esquemaCambio.safeParse(datos);
    const crc = resultado.success ? resultado.data.rates.CRC : undefined;
    const eur = resultado.success ? resultado.data.rates.EUR : undefined;
    if (!resultado.success || !crc || !eur || crc <= 0 || eur <= 0) {
      console.error('[widgets] La respuesta del tipo de cambio no tiene el formato esperado');
      throw new AppError(502, 'El servicio de tipo de cambio devolvió una respuesta inválida');
    }

    const marca = resultado.data.time_last_update_unix;
    return {
      usd: Math.round(crc * 100) / 100,
      eur: Math.round((crc / eur) * 100) / 100,
      actualizado: marca ? new Date(marca * 1000).toISOString() : new Date().toISOString(),
      fuente: 'ExchangeRate-API',
      fuente_url: 'https://www.exchangerate-api.com',
    };
  });
}

// ---------------------------------------------------------------------
// Geocodificación (Nominatim / OpenStreetMap - sin llave)
// Convierte un texto tipo "Volcán Poás" en coordenadas para el formulario.
// La política de uso de Nominatim pide un User-Agent identificable y
// máximo 1 petición por segundo: el botón del formulario es un humano,
// así que no se alcanza el límite. No se cachea para dar siempre el dato más nuevo.
// ---------------------------------------------------------------------
const esquemaGeocodificacion = z.array(
  z.object({ lat: z.string(), lon: z.string(), display_name: z.string() })
);

export interface UbicacionGeocodificada {
  latitud: number;
  longitud: number;
  nombre: string;
}

export async function buscarUbicacion(texto: string): Promise<UbicacionGeocodificada> {
  const parametros = new URLSearchParams({ q: texto, format: 'jsonv2', limit: '1' });

  let respuesta: Response;
  try {
    respuesta = await fetch(`https://nominatim.openstreetmap.org/search?${parametros}`, {
      signal: AbortSignal.timeout(TIEMPO_LIMITE_MS),
      headers: { 'User-Agent': 'GlobalNews/1.0 (proyecto academico de periodismo web)' },
    });
  } catch {
    throw new AppError(502, 'No se pudo contactar el servicio de geocodificación');
  }

  if (!respuesta.ok) {
    console.error(`[widgets] geocodificacion respondió con código ${respuesta.status}`);
    throw new AppError(502, 'El servicio de geocodificación no está disponible por ahora');
  }

  let datos: unknown;
  try {
    datos = await respuesta.json();
  } catch {
    throw new AppError(502, 'El servicio de geocodificación devolvió una respuesta inválida');
  }

  const resultado = esquemaGeocodificacion.safeParse(datos);
  const encontrado = resultado.success ? resultado.data[0] : undefined;
  if (!encontrado) throw new AppError(404, 'No se encontró esa ubicación. Intente con otro nombre.');

  return {
    latitud: Number(encontrado.lat),
    longitud: Number(encontrado.lon),
    nombre: encontrado.display_name,
  };
}

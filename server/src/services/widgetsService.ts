import { z } from 'zod';
import { env } from '../config/env.js';
import { AppError } from '../utils/errores.js';
import type { Clima, TipoCambio } from '../types/widgets.js';

/*
 * Servicio de widgets: consulta APIs externas en nombre del frontend.
 * - La llave de la API vive solo en el servidor (.env) y nunca llega al navegador.
 * - Los resultados se guardan en memoria unos minutos: así muchos visitantes
 *   no agotan el límite de peticiones del proveedor.
 * - NUNCA se escriben en mensajes ni en consola las URLs con la llave.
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
    if (respuesta.status === 401) {
      console.error('[widgets] La llave de la API es inválida o todavía no está activa (revise el .env)');
    }
    throw new AppError(502, `El servicio de ${servicio} no está disponible por ahora`);
  }

  try {
    return await respuesta.json();
  } catch {
    throw new AppError(502, `El servicio de ${servicio} devolvió una respuesta inválida`);
  }
}

// ---------------------------------------------------------------------
// Clima (OpenWeatherMap - requiere llave)
// ---------------------------------------------------------------------
const esquemaClima = z.object({
  main: z.object({ temp: z.number(), feels_like: z.number(), humidity: z.number() }),
  weather: z
    .array(z.object({ description: z.string(), icon: z.string().regex(/^\d{2}[dn]$/) }))
    .min(1),
});

function capitalizar(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export async function obtenerClima(): Promise<Clima> {
  const llave = env.widgets.openWeatherApiKey;
  if (!llave) throw new AppError(503, 'El widget del clima no está configurado en el servidor');

  return conCache('clima', TTL_CLIMA_MS, async () => {
    const parametros = new URLSearchParams({
      lat: String(env.widgets.latitud),
      lon: String(env.widgets.longitud),
      units: 'metric',
      lang: 'es',
      appid: llave,
    });
    const datos = await pedirJson(`https://api.openweathermap.org/data/2.5/weather?${parametros}`, 'clima');

    const resultado = esquemaClima.safeParse(datos);
    if (!resultado.success) {
      console.error('[widgets] La respuesta del clima no tiene el formato esperado');
      throw new AppError(502, 'El servicio de clima devolvió una respuesta inválida');
    }

    const { main, weather } = resultado.data;
    const actual = weather[0]!;
    return {
      ubicacion: env.widgets.ubicacion,
      temperatura: Math.round(main.temp),
      sensacion: Math.round(main.feels_like),
      humedad: Math.round(main.humidity),
      descripcion: capitalizar(actual.description),
      icono_url: `https://openweathermap.org/img/wn/${actual.icon}@2x.png`,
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

import type { ErrorCampo, RespuestaError } from '../types/api';

/** URL base de la API, se configura en el archivo .env (VITE_API_URL) */
export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';

/** Origen del servidor sin el sufijo /api (ej. http://localhost:3001), para archivos subidos */
export const URL_BASE: string = API_URL.replace(/\/api\/?$/, '');

/**
 * Convierte la imagen_url de una noticia en una dirección que el navegador pueda cargar.
 * - Rutas relativas del server ("/uploads/...") -> se les antepone el origen de la API.
 * - URLs absolutas (https://picsum.photos/...) -> se dejan igual.
 */
export function resolverImagen(url?: string | null): string {
  if (!url) return '';
  return url.startsWith('/') ? `${URL_BASE}${url}` : url;
}

/** Clave con la que se guarda el token en localStorage */
const CLAVE_TOKEN = 'globalnews_token';

export const tokenStorage = {
  obtener: (): string | null => localStorage.getItem(CLAVE_TOKEN),
  guardar: (token: string): void => localStorage.setItem(CLAVE_TOKEN, token),
  borrar: (): void => localStorage.removeItem(CLAVE_TOKEN),
};

export class ErrorApi extends Error {
  readonly codigo: number;
  readonly detalles?: unknown;

  constructor(codigo: number, mensaje: string, detalles?: unknown) {
    super(mensaje);
    this.name = 'ErrorApi';
    this.codigo = codigo;
    this.detalles = detalles;
  }

  /** Mensaje de error de un campo del formulario (si el servidor lo envió) */
  errorDeCampo(campo: string): string | undefined {
    if (!Array.isArray(this.detalles)) return undefined;
    return (this.detalles as ErrorCampo[]).find((d) => d.campo === campo)?.mensaje;
  }
}

function esRespuestaError(datos: unknown): datos is RespuestaError {
  return typeof datos === 'object' && datos !== null && (datos as RespuestaError).ok === false
    && typeof (datos as RespuestaError).error?.mensaje === 'string';
}

/**
 * Función única para llamar a la API con fetch.
 */
export async function peticion<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const encabezados = new Headers(opciones.headers);
  const token = tokenStorage.obtener();
  if (token) encabezados.set('Authorization', `Bearer ${token}`);
  if (opciones.body && !(opciones.body instanceof FormData)) {
    encabezados.set('Content-Type', 'application/json');
  }

  let respuesta: Response;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, { ...opciones, headers: encabezados });
  } catch {
    throw new ErrorApi(0, 'No se pudo conectar con el servidor. Verifique que la API esté encendida.');
  }

  const datos: any = await respuesta.json().catch(() => null);
  
  if (!respuesta.ok) {
    if (esRespuestaError(datos)) {
      throw new ErrorApi(datos.error.codigo, datos.error.mensaje, datos.error.detalles);
    }
    throw new ErrorApi(respuesta.status, 'Ocurrió un error inesperado');
  }

  // Si el backend devuelve { ok: true, data: ... }, devolvemos solo 'data'
  if (datos && typeof datos === 'object' && datos.ok === true && 'data' in datos) {
    return datos.data;
  }

  return datos as T;
}
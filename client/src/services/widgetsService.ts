import { peticion } from './api';
import type { Clima, TipoCambio } from '../types/widgets';

// La llave de la API externa nunca está en el navegador: el servidor la usa por nosotros.
export const obtenerClima = () => peticion<Clima>('/widgets/clima');
export const obtenerTipoCambio = () => peticion<TipoCambio>('/widgets/tipo-cambio');

export interface UbicacionGeocodificada {
  latitud: number;
  longitud: number;
  nombre: string;
}

/** Geocodificación (Nominatim vía server): solo administrador, la usa el formulario de noticias. */
export const buscarUbicacion = (q: string) =>
  peticion<UbicacionGeocodificada>(`/widgets/buscar-ubicacion?q=${encodeURIComponent(q)}`);

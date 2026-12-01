// Tipos de las respuestas del módulo de widgets (clima y tipo de cambio)

export interface Clima {
  ubicacion: string;
  /** Grados Celsius, redondeados */
  temperatura: number;
  sensacion: number;
  /** Porcentaje */
  humedad: number;
  descripcion: string;
  /** Emoji según el código meteorológico (Open-Meteo ya no envía URLs de íconos) */
  icono: string;
  actualizado: string;
}

export interface TipoCambio {
  /** Colones por 1 dólar */
  usd: number;
  /** Colones por 1 euro */
  eur: number;
  actualizado: string;
  fuente: string;
  fuente_url: string;
}

/** Resultado de buscar un lugar por nombre (geocodificación con Nominatim) */
export interface UbicacionGeocodificada {
  latitud: number;
  longitud: number;
  nombre: string;
}

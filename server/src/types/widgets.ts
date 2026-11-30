// Tipos de las respuestas del módulo de widgets (clima y tipo de cambio)

export interface Clima {
  ubicacion: string;
  /** Grados Celsius, redondeados */
  temperatura: number;
  sensacion: number;
  /** Porcentaje */
  humedad: number;
  descripcion: string;
  icono_url: string;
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

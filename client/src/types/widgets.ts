// Tipos de lo que devuelve /api/widgets/* (ver server/src/types/widgets.ts)

export interface Clima {
  ubicacion: string;
  temperatura: number;
  sensacion: number;
  humedad: number;
  descripcion: string;
  /** Emoji según el código meteorológico (Open-Meteo) */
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

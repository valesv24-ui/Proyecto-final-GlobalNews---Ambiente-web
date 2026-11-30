import { peticion } from './api';
import type { Clima, TipoCambio } from '../types/widgets';

// La llave de la API externa nunca está en el navegador: el servidor la usa por nosotros.
export const obtenerClima = () => peticion<Clima>('/widgets/clima');
export const obtenerTipoCambio = () => peticion<TipoCambio>('/widgets/tipo-cambio');

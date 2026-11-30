import type { PaquetePauta } from '../types/paquete';

/**
 * Paquetes inventados para trabajar la interfaz sin backend.
 * Son los mismos 3 que carga server/scripts/seed.ts, así que al conectar
 * la API real la pantalla se ve igual. Se elimina cuando exista GET /api/paquetes.
 */
export const paquetesMock: PaquetePauta[] = [
  {
    id: 1,
    nombre: 'Semanal',
    descripcion: 'Anuncio visible durante 7 días en la página principal',
    precio: '15.00',
    duracion_dias: 7,
    activo: true,
  },
  {
    id: 2,
    nombre: 'Mensual',
    descripcion: 'Anuncio visible durante 30 días con posición destacada',
    precio: '50.00',
    duracion_dias: 30,
    activo: true,
  },
  {
    id: 3,
    nombre: 'Publirreportaje',
    descripcion: 'Artículo patrocinado completo durante 15 días',
    precio: '80.00',
    duracion_dias: 15,
    activo: true,
  },
];

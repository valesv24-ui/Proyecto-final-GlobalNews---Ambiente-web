// Tipos del módulo de publicidad (reflejan la tabla paquetes_pauta del servidor)

export interface PaquetePauta {
  id: number;
  nombre: string;
  descripcion: string | null;
  /** PostgreSQL devuelve NUMERIC como texto, por ejemplo "15.00" */
  precio: string;
  duracion_dias: number;
  activo: boolean;
}

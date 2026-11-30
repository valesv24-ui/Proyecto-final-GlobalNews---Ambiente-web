import dotenv from 'dotenv';

// Carga las variables definidas en el archivo .env
dotenv.config();

/**
 * Lee una variable obligatoria: si falta, el servidor no arranca
 * y muestra qué variable hay que agregar al .env.
 */
function requerida(nombre: string): string {
  const valor = process.env[nombre];
  if (!valor) throw new Error(`Falta la variable de entorno ${nombre} en el archivo .env`);
  return valor;
}

// Interfaz con las variables de entorno que usa la aplicación
interface Env {
  port: number;
  nodeEnv: string;
  clientUrl: string;
  db: {
    host: string;
    port: number;
    user: string;
    password: string;
    name: string;
  };
  jwt: {
    secreto: string;
    expiraEn: string;
  };
  // Widgets de API externa. La llave es opcional: sin ella el servidor arranca y solo el widget del clima avisa que no está configurado
  widgets: {
    openWeatherApiKey: string;
    ubicacion: string;
    latitud: number;
    longitud: number;
  };
}

/** Lee un número opcional; si falta o no es válido, usa el valor por defecto. */
function numeroOpcional(nombre: string, porDefecto: number): number {
  const valor = Number(process.env[nombre]);
  return process.env[nombre] && Number.isFinite(valor) ? valor : porDefecto;
}

// Objeto único de configuración: el resto del código lee de aquí y no de process.env
export const env: Env = {
  port: Number(process.env.PORT ?? 3001),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  clientUrl: process.env.CLIENT_URL ?? 'http://localhost:5173',
  db: {
    host: process.env.DB_HOST ?? 'localhost',
    port: Number(process.env.DB_PORT ?? 5432),
    user: process.env.DB_USER ?? 'postgres',
    password: process.env.DB_PASSWORD ?? '',
    name: process.env.DB_NAME ?? 'globalnews',
  },
  jwt: {
    secreto: requerida('JWT_SECRET'),
    expiraEn: process.env.JWT_EXPIRES_IN ?? '8h',
  },
  widgets: {
    openWeatherApiKey: process.env.OPENWEATHER_API_KEY ?? '',
    ubicacion: process.env.WIDGET_UBICACION ?? 'Ciudad Quesada, San Carlos',
    latitud: numeroOpcional('WIDGET_LAT', 10.3236),
    longitud: numeroOpcional('WIDGET_LON', -84.4283),
  },
};

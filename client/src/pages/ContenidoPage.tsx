import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import CampoAreaTexto from '../components/CampoAreaTexto';
import CampoFormulario from '../components/CampoFormulario';
import { obtenerPaquetes } from '../services/paquetesService';
import type { PaquetePauta } from '../types/paquete';
import type { BorradorPublicacion, EstadoPago, TipoPublicacion } from '../types/publicacion';

interface OpcionTipo {
  valor: TipoPublicacion;
  nombre: string;
  descripcion: string;
  etiquetaTitulo: string;
  ejemploTitulo: string;
  ejemploContenido: string;
}

const TIPOS: OpcionTipo[] = [
  {
    valor: 'ficha_negocio',
    nombre: 'Ficha de negocio',
    descripcion: 'Presenta tu negocio: qué ofrece, dónde y cómo contactarte.',
    etiquetaTitulo: 'Nombre del negocio',
    ejemploTitulo: 'Soda Doña Marta',
    ejemploContenido: 'Comida casera en el centro de San Carlos. Abierto de lunes a sábado de 7 a. m. a 6 p. m.',
  },
  {
    valor: 'anuncio_producto',
    nombre: 'Anuncio de producto',
    descripcion: 'Destaca un producto o una oferta concreta.',
    etiquetaTitulo: 'Nombre del producto',
    ejemploTitulo: 'Café de altura de la zona norte',
    ejemploContenido: 'Café 100 % arábica, tostado artesanal. Bolsa de 500 g con envío a todo el país.',
  },
  {
    valor: 'publirreportaje',
    nombre: 'Publirreportaje',
    descripcion: 'Un artículo patrocinado completo sobre tu marca.',
    etiquetaTitulo: 'Título del artículo',
    ejemploTitulo: 'Cómo una cooperativa llevó su queso a todo el país',
    ejemploContenido: 'Escribe aquí el texto completo del artículo patrocinado...',
  },
];

const FORMULARIO_VACIO: BorradorPublicacion = {
  tipo: 'ficha_negocio',
  titulo: '',
  contenido: '',
  imagen_url: '',
  enlace_url: '',
};

const MAX_TITULO = 200;
const MIN_CONTENIDO = 20;
const MAX_URL = 500;

type Errores = Partial<Record<keyof BorradorPublicacion, string>>;

function esUrlHttp(valor: string): boolean {
  try {
    const url = new URL(valor);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/** Validación de la pantalla (el servidor volverá a validar con Zod cuando exista el endpoint). */
function validar(datos: BorradorPublicacion): Errores {
  const errores: Errores = {};
  const titulo = datos.titulo.trim();
  const contenido = datos.contenido.trim();
  const imagen = datos.imagen_url.trim();
  const enlace = datos.enlace_url.trim();

  if (!titulo) errores.titulo = 'El título es obligatorio';
  else if (titulo.length > MAX_TITULO) errores.titulo = `Máximo ${MAX_TITULO} caracteres`;

  if (!contenido) errores.contenido = 'El contenido es obligatorio';
  else if (contenido.length < MIN_CONTENIDO) errores.contenido = `Escribe al menos ${MIN_CONTENIDO} caracteres`;

  if (imagen && (!esUrlHttp(imagen) || imagen.length > MAX_URL)) errores.imagen_url = 'Ingresa una dirección válida que empiece con http:// o https://';
  if (enlace && (!esUrlHttp(enlace) || enlace.length > MAX_URL)) errores.enlace_url = 'Ingresa una dirección válida que empiece con http:// o https://';

  return errores;
}

/** Paso 2 del flujo del publicitario: escribir el contenido de la publicación. */
export default function ContenidoPage() {
  const navegar = useNavigate();
  const [parametros] = useSearchParams();
  const paqueteId = Number(parametros.get('paquete'));

  const [paquete, setPaquete] = useState<PaquetePauta | null>(null);
  const [cargando, setCargando] = useState(true);
  const [datos, setDatos] = useState<BorradorPublicacion>(FORMULARIO_VACIO);
  const [errores, setErrores] = useState<Errores>({});
  const [imagenRota, setImagenRota] = useState<string | null>(null);

  useEffect(() => {
    let cancelado = false;
    obtenerPaquetes()
      .then((lista) => {
        if (!cancelado) setPaquete(lista.find((p) => p.id === paqueteId) ?? null);
      })
      .catch(() => {
        if (!cancelado) setPaquete(null);
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });
    return () => {
      cancelado = true;
    };
  }, [paqueteId]);

  function cambiar<K extends keyof BorradorPublicacion>(campo: K, valor: BorradorPublicacion[K]) {
    setDatos((anterior) => ({ ...anterior, [campo]: valor }));
    if (errores[campo]) setErrores((anterior) => ({ ...anterior, [campo]: undefined }));
  }

  function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const encontrados = validar(datos);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0 || !paquete) return;

    const borrador: BorradorPublicacion = {
      ...datos,
      titulo: datos.titulo.trim(),
      contenido: datos.contenido.trim(),
      imagen_url: datos.imagen_url.trim(),
      enlace_url: datos.enlace_url.trim(),
    };
    const estado: EstadoPago = { paqueteId: paquete.id, borrador };
    // Paso 3 (siguiente tarea): la pantalla de pago recibe el borrador
    navegar('/publicidad/pago', { state: estado });
  }

  if (cargando) return <p className="py-10 text-center">Cargando paquete...</p>;

  if (!paquete) {
    return (
      <section role="alert" className="mx-auto max-w-md rounded-lg bg-white p-6 text-center shadow">
        <h1 className="text-xl font-bold text-primario">Primero elige un paquete</h1>
        <p className="mt-2 text-sm text-slate-500">No encontramos el paquete seleccionado.</p>
        <Link to="/publicidad/paquetes" className="mt-4 inline-block rounded bg-primario px-4 py-2 font-semibold text-white hover:opacity-90">
          Ver paquetes
        </Link>
      </section>
    );
  }

  const tipoActual = TIPOS.find((t) => t.valor === datos.tipo) ?? TIPOS[0];
  const imagenValida = datos.imagen_url.trim() !== '' && esUrlHttp(datos.imagen_url.trim());

  return (
    <section className="mx-auto max-w-2xl">
      <h1 className="text-3xl font-extrabold text-primario">Contenido de tu publicación</h1>

      <p className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-primario/10 px-4 py-2 text-sm">
        <span>
          Paquete: <strong>{paquete.nombre}</strong> · {paquete.duracion_dias} días · ${Number(paquete.precio).toFixed(2)}
        </span>
        <Link to="/publicidad/paquetes" className="text-primario-claro underline">Cambiar paquete</Link>
      </p>

      <form onSubmit={manejarEnvio} noValidate className="mt-6 space-y-5 rounded-lg bg-white p-6 shadow">
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">Tipo de publicación</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {TIPOS.map((tipo) => (
              <label
                key={tipo.valor}
                className={`cursor-pointer rounded border p-3 text-sm focus-within:ring-2 focus-within:ring-primario-claro ${
                  datos.tipo === tipo.valor ? 'border-primario bg-primario/10' : 'border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  name="tipo"
                  className="sr-only"
                  checked={datos.tipo === tipo.valor}
                  onChange={() => cambiar('tipo', tipo.valor)}
                />
                <span className="block font-semibold">{tipo.nombre}</span>
                <span className="mt-1 block text-gray-600">{tipo.descripcion}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <CampoFormulario
          id="titulo"
          etiqueta={tipoActual.etiquetaTitulo}
          placeholder={`Ej.: ${tipoActual.ejemploTitulo}`}
          maxLength={MAX_TITULO}
          value={datos.titulo}
          onChange={(e) => cambiar('titulo', e.target.value)}
          error={errores.titulo}
        />

        <CampoAreaTexto
          id="contenido"
          etiqueta="Contenido"
          placeholder={`Ej.: ${tipoActual.ejemploContenido}`}
          rows={datos.tipo === 'publirreportaje' ? 10 : 6}
          value={datos.contenido}
          onChange={(e) => cambiar('contenido', e.target.value)}
          error={errores.contenido}
          ayuda={`${datos.contenido.trim().length} caracteres`}
        />

        <CampoFormulario
          id="imagen_url"
          etiqueta="Imagen (opcional)"
          type="url"
          placeholder="https://ejemplo.com/imagen.jpg"
          value={datos.imagen_url}
          onChange={(e) => cambiar('imagen_url', e.target.value)}
          error={errores.imagen_url}
        />
        {imagenValida && imagenRota !== datos.imagen_url.trim() && (
          <img
            src={datos.imagen_url.trim()}
            alt="Vista previa de la imagen"
            onError={() => setImagenRota(datos.imagen_url.trim())}
            className="max-h-48 rounded border border-slate-200 object-cover"
          />
        )}
        {imagenValida && imagenRota === datos.imagen_url.trim() && (
          <p className="text-sm text-advertencia">No se pudo cargar la imagen. Revisa que la dirección sea correcta.</p>
        )}

        <CampoFormulario
          id="enlace_url"
          etiqueta="Enlace a tu sitio (opcional)"
          type="url"
          placeholder="https://minegocio.com"
          value={datos.enlace_url}
          onChange={(e) => cambiar('enlace_url', e.target.value)}
          error={errores.enlace_url}
        />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <Link to="/publicidad/paquetes" className="rounded border border-gray-300 px-4 py-2 text-center font-medium hover:bg-slate-50">
            Atrás
          </Link>
          <button type="submit" className="rounded bg-primario px-6 py-2 font-semibold text-white hover:opacity-90">
            Continuar al pago
          </button>
        </div>
      </form>
    </section>
  );
}

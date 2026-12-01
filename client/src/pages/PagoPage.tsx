import { useEffect, useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { Check, CreditCard, Lock } from 'lucide-react';
import CampoFormulario from '../components/CampoFormulario';
import {
  procesarPagoSimulado,
  TARJETA_PRUEBA_APROBADA,
  TARJETA_PRUEBA_RECHAZADA,
} from '../services/pagosService';
import { obtenerPaquetes } from '../services/paquetesService';
import type { ResultadoPago } from '../types/pago';
import type { PaquetePauta } from '../types/paquete';
import type { EstadoPago } from '../types/publicacion';

interface DatosTarjeta {
  titular: string;
  numero: string;
  vencimiento: string;
  cvv: string;
}

type Errores = Partial<Record<keyof DatosTarjeta, string>>;

const TARJETA_VACIA: DatosTarjeta = { titular: '', numero: '', vencimiento: '', cvv: '' };
const formatoMoneda = new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'USD' });

/** Algoritmo de Luhn: detecta números de tarjeta mal digitados. */
function pasaLuhn(digitos: string): boolean {
  let suma = 0;
  let doble = false;
  for (let i = digitos.length - 1; i >= 0; i--) {
    let n = Number(digitos[i]);
    if (doble) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    suma += n;
    doble = !doble;
  }
  return suma % 10 === 0;
}

function vencimientoVigente(texto: string): boolean {
  const partes = /^(\d{2})\/(\d{2})$/.exec(texto);
  if (!partes) return false;
  const mes = Number(partes[1]);
  const anio = 2000 + Number(partes[2]);
  if (mes < 1 || mes > 12) return false;
  const hoy = new Date();
  return anio > hoy.getFullYear() || (anio === hoy.getFullYear() && mes >= hoy.getMonth() + 1);
}

function validar(datos: DatosTarjeta): Errores {
  const errores: Errores = {};
  const digitos = datos.numero.replace(/\D/g, '');

  if (!datos.titular.trim()) errores.titular = 'Ingresa el nombre que aparece en la tarjeta';
  if (digitos.length !== 16 || !pasaLuhn(digitos)) errores.numero = 'Número de tarjeta inválido';
  if (!vencimientoVigente(datos.vencimiento)) errores.vencimiento = 'Fecha inválida o vencida (MM/AA)';
  if (!/^\d{3,4}$/.test(datos.cvv)) errores.cvv = 'Debe tener 3 o 4 dígitos';
  return errores;
}

function formatearNumero(valor: string): string {
  return valor.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatearVencimiento(valor: string): string {
  const digitos = valor.replace(/\D/g, '').slice(0, 4);
  return digitos.length > 2 ? `${digitos.slice(0, 2)}/${digitos.slice(2)}` : digitos;
}

/** Paso 3 del flujo del publicitario: pago en línea (pasarela simulada, modo sandbox). */
export default function PagoPage() {
  const ubicacion = useLocation();
  const navegar = useNavigate();
  const estado = ubicacion.state as EstadoPago | null;

  const [paquete, setPaquete] = useState<PaquetePauta | null>(null);
  const [cargando, setCargando] = useState(estado?.paqueteId !== undefined);
  const [tarjeta, setTarjeta] = useState<DatosTarjeta>(TARJETA_VACIA);
  const [errores, setErrores] = useState<Errores>({});
  const [procesando, setProcesando] = useState(false);
  const [rechazo, setRechazo] = useState<string | null>(null);
  const [resultado, setResultado] = useState<ResultadoPago | null>(null);

  const paqueteId = estado?.paqueteId;

  useEffect(() => {
    // Tras un pago aprobado el estado del historial se limpia y paqueteId queda
    // undefined: no hay que recargar ni borrar el paquete de la pantalla de éxito.
    if (paqueteId === undefined) return;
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

  function cambiar<K extends keyof DatosTarjeta>(campo: K, valor: string) {
    setTarjeta((anterior) => ({ ...anterior, [campo]: valor }));
    if (errores[campo]) setErrores((anterior) => ({ ...anterior, [campo]: undefined }));
  }

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (procesando || !paquete || !estado) return;
    const encontrados = validar(tarjeta);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) return;

    setRechazo(null);
    setProcesando(true);
    try {
      // La tarjeta rechazada se resuelve en el cliente; si "pasa", la API registra
      // el pago de la publicación (creándola primero si aún no existe).
      const respuesta = await procesarPagoSimulado(tarjeta.numero, estado);
      if (respuesta.estado === 'completado') {
        setTarjeta(TARJETA_VACIA); // no conservamos datos de tarjeta
        setResultado(respuesta);
        // Limpia el estado del historial para que recargar la página no permita pagar dos veces
        navegar(ubicacion.pathname, { replace: true, state: null });
      } else {
        setRechazo(respuesta.mensaje);
      }
    } catch (error: unknown) {
      setRechazo(error instanceof Error ? error.message : 'No se pudo procesar el pago. Intenta de nuevo.');
    } finally {
      setProcesando(false);
    }
  }

  // Pago aprobado: la publicación queda pendiente de revisión
  if (resultado && paquete) {
    return (
      <section className="mx-auto max-w-md rounded-lg bg-white p-8 text-center shadow">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-exito/15 text-exito">
          <Check className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-primario">¡Pago recibido!</h1>
        <p className="mt-2 text-sm text-slate-600">
          Tu publicación quedó en estado <strong className="text-advertencia">Pendiente de revisión</strong>.
          Un administrador la revisará antes de mostrarla en el sitio.
        </p>
        <dl className="mt-5 space-y-1 rounded bg-slate-50 p-4 text-left text-sm">
          <div className="flex justify-between"><dt className="text-slate-500">Paquete</dt><dd>{paquete.nombre}</dd></div>
          <div className="flex justify-between"><dt className="text-slate-500">Monto</dt><dd>{formatoMoneda.format(Number(paquete.precio))}</dd></div>
          <div className="flex justify-between"><dt className="text-slate-500">Referencia</dt><dd className="font-mono">{resultado.referencia}</dd></div>
        </dl>
        {/* La ruta /publicidad/publicaciones se crea en la tarea 8 */}
        <Link to="/publicidad/publicaciones" className="mt-6 inline-block rounded bg-primario px-5 py-2 font-semibold text-white hover:opacity-90">
          Ver mis publicaciones
        </Link>
      </section>
    );
  }

  if (cargando) return <p className="py-10 text-center">Cargando...</p>;

  // Se entró directo a la URL sin pasar por el formulario de contenido
  if (!estado || !paquete) {
    return (
      <section role="alert" className="mx-auto max-w-md rounded-lg bg-white p-6 text-center shadow">
        <h1 className="text-xl font-bold text-primario">No hay nada que pagar</h1>
        <p className="mt-2 text-sm text-slate-500">Primero elige un paquete y escribe el contenido de tu publicación.</p>
        <Link to="/publicidad/paquetes" className="mt-4 inline-block rounded bg-primario px-4 py-2 font-semibold text-white hover:opacity-90">
          Ver paquetes
        </Link>
      </section>
    );
  }

  const { borrador } = estado;

  return (
    <section className="mx-auto max-w-4xl">
      <h1 className="text-3xl font-extrabold text-primario">Pago</h1>

      <div className="mt-6 grid gap-6 md:grid-cols-5">
        {/* Resumen del pedido */}
        <aside className="h-fit rounded-lg bg-white p-6 shadow md:col-span-2">
          <h2 className="text-lg font-bold">Resumen</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div><dt className="text-slate-500">Paquete</dt><dd className="font-medium">{paquete.nombre} · {paquete.duracion_dias} días</dd></div>
            <div><dt className="text-slate-500">Publicación</dt><dd className="font-medium break-words">{borrador.titulo}</dd></div>
          </dl>
          <p className="mt-4 flex items-baseline justify-between border-t border-slate-200 pt-4">
            <span className="text-sm text-slate-500">Total</span>
            <span className="text-3xl font-extrabold">{formatoMoneda.format(Number(paquete.precio))}</span>
          </p>
          <Link to={`/publicidad/contenido?paquete=${paquete.id}`} className="mt-3 inline-block text-sm text-primario-claro underline">
            Editar contenido
          </Link>
        </aside>

        {/* Formulario de tarjeta */}
        <form onSubmit={manejarEnvio} noValidate className="space-y-4 rounded-lg bg-white p-6 shadow md:col-span-3">
          <p className="rounded bg-info/10 p-3 text-sm text-info">
            <strong>Modo de prueba:</strong> no se cobra nada. Usa <code>{TARJETA_PRUEBA_APROBADA}</code> para un pago aprobado
            o <code>{TARJETA_PRUEBA_RECHAZADA}</code> para uno rechazado, con cualquier fecha futura y CVV. No ingreses una tarjeta real.
          </p>

          {rechazo && <p role="alert" className="rounded bg-error/10 p-3 text-sm text-error">{rechazo}</p>}

          <CampoFormulario
            id="titular"
            etiqueta="Nombre en la tarjeta"
            autoComplete="off"
            value={tarjeta.titular}
            onChange={(e) => cambiar('titular', e.target.value)}
            error={errores.titular}
          />
          <CampoFormulario
            id="numero"
            etiqueta="Número de tarjeta"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0000 0000 0000 0000"
            value={tarjeta.numero}
            onChange={(e) => cambiar('numero', formatearNumero(e.target.value))}
            error={errores.numero}
          />
          <div className="grid grid-cols-2 gap-4">
            <CampoFormulario
              id="vencimiento"
              etiqueta="Vencimiento"
              inputMode="numeric"
              autoComplete="off"
              placeholder="MM/AA"
              value={tarjeta.vencimiento}
              onChange={(e) => cambiar('vencimiento', formatearVencimiento(e.target.value))}
              error={errores.vencimiento}
            />
            <CampoFormulario
              id="cvv"
              etiqueta="CVV"
              inputMode="numeric"
              autoComplete="off"
              maxLength={4}
              value={tarjeta.cvv}
              onChange={(e) => cambiar('cvv', e.target.value.replace(/\D/g, ''))}
              error={errores.cvv}
            />
          </div>

          <button
            type="submit"
            disabled={procesando}
            className="flex w-full items-center justify-center gap-2 rounded bg-primario py-2.5 font-semibold text-white hover:opacity-90 disabled:opacity-60"
          >
            <CreditCard className="h-4 w-4" aria-hidden="true" />
            {procesando ? 'Procesando pago...' : `Pagar ${formatoMoneda.format(Number(paquete.precio))}`}
          </button>
          <p className="flex items-center justify-center gap-1 text-xs text-slate-500">
            <Lock className="h-3 w-3" aria-hidden="true" /> Pasarela simulada · los datos de la tarjeta no se guardan
          </p>
        </form>
      </div>
    </section>
  );
}

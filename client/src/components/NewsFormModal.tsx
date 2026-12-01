import { useState } from 'react';
import { noticiasService } from '../services/noticiasService.js';
import type { Noticia } from '../services/noticiasService.js';
import type { Categoria } from '../services/categoriasService.js';
import { buscarUbicacion } from '../services/widgetsService.js';
import { ErrorApi } from '../services/api.js';

interface NewsFormModalProps {
  /** Noticia en edición; null significa creación */
  noticia: Noticia | null;
  categorias: Categoria[];
  onClose: () => void;
  /** Se avisa con el id guardado para que la página recargue el listado */
  onGuardado: () => void;
}

const formularioVacio = {
  titulo: '',
  resumen: '',
  contenido: '',
  categoria_id: '',
  autor_id: '',
  ubicacion_nombre: '',
  latitud: '',
  longitud: '',
  palabras_clave: '',
};

/**
 * Formulario de crear/editar noticia extraído de AdminNewsPage.
 * Se reutiliza en el Inicio (solo el administrador) y en la vista Noticias,
 * con el mismo diseño y validación que antes.
 */
export const NewsFormModal = ({ noticia, categorias, onClose, onGuardado }: NewsFormModalProps) => {
  const editMode = noticia?.id ?? null;
  const [formData, setFormData] = useState(() =>
    noticia
      ? {
          titulo: noticia.titulo,
          resumen: noticia.resumen,
          contenido: noticia.contenido,
          categoria_id: noticia.categoria_id.toString(),
          autor_id: noticia.autor_id?.toString() || '',
          ubicacion_nombre: noticia.ubicacion_nombre || '',
          latitud: noticia.latitud?.toString() || '',
          longitud: noticia.longitud?.toString() || '',
          palabras_clave: (noticia.palabras_clave ?? []).join(', '),
        }
      : { ...formularioVacio },
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [buscandoUbicacion, setBuscandoUbicacion] = useState(false);
  const [avisoUbicacion, setAvisoUbicacion] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  /**
   * Geocodifica el texto de "Ubicación" con Nominatim (vía API propia) y
   * rellena latitud/longitud automáticamente. El usuario puede ajustarlas a mano.
   */
  const manejarBuscarUbicacion = async () => {
    if (!formData.ubicacion_nombre.trim()) {
      setAvisoUbicacion({ tipo: 'error', texto: 'Escriba primero el nombre de la ubicación.' });
      return;
    }
    setBuscandoUbicacion(true);
    setAvisoUbicacion(null);
    try {
      const datos = await buscarUbicacion(formData.ubicacion_nombre.trim());
      setFormData((actual) => ({
        ...actual,
        latitud: datos.latitud.toFixed(6),
        longitud: datos.longitud.toFixed(6),
      }));
      setAvisoUbicacion({ tipo: 'ok', texto: `Ubicación encontrada: ${datos.nombre}` });
    } catch (err) {
      setAvisoUbicacion({
        tipo: 'error',
        texto: err instanceof ErrorApi ? err.message : 'No se pudo buscar la ubicación.',
      });
    } finally {
      setBuscandoUbicacion(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    data.append('titulo', formData.titulo);
    data.append('resumen', formData.resumen);
    data.append('contenido', formData.contenido);
    data.append('categoria_id', formData.categoria_id);
    data.append('autor_id', formData.autor_id);
    data.append('ubicacion_nombre', formData.ubicacion_nombre);
    data.append('latitud', formData.latitud);
    data.append('longitud', formData.longitud);
    data.append('palabras_clave', formData.palabras_clave);
    if (imageFile) data.append('imagen', imageFile);

    try {
      if (editMode) {
        await noticiasService.actualizar(editMode, data);
      } else {
        await noticiasService.crear(data);
      }
      onClose();
      onGuardado();
    } catch (err) {
      alert('Error al guardar la noticia');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-4xl my-8 overflow-hidden">
        <div className="p-6 border-b bg-slate-50 flex justify-between items-center">
          <h2 className="text-xl font-semibold">{editMode ? 'Editar Noticia' : 'Nueva Noticia'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">&times;</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <input className="w-full rounded-lg border p-2 focus:ring-2 focus:ring-primario-claro outline-none" placeholder="Título" value={formData.titulo} onChange={e => setFormData({...formData, titulo: e.target.value})} required />
              <textarea className="w-full rounded-lg border p-2 h-24 focus:ring-2 focus:ring-primario-claro outline-none" placeholder="Resumen" value={formData.resumen} onChange={e => setFormData({...formData, resumen: e.target.value})} required />
              <textarea className="w-full rounded-lg border p-2 h-48 focus:ring-2 focus:ring-primario-claro outline-none" placeholder="Contenido" value={formData.contenido} onChange={e => setFormData({...formData, contenido: e.target.value})} required />

              <div className="grid grid-cols-2 gap-4">
                <select className="w-full rounded-lg border p-2 focus:ring-2 focus:ring-primario-claro outline-none" value={formData.categoria_id} onChange={e => setFormData({...formData, categoria_id: e.target.value})} required>
                  <option value="">Seleccionar Categoría</option>
                  {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
                <input className="w-full rounded-lg border p-2 focus:ring-2 focus:ring-primario-claro outline-none" type="number" placeholder="Autor ID" value={formData.autor_id} onChange={e => setFormData({...formData, autor_id: e.target.value})} />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <input className="w-full rounded-lg border p-2 focus:ring-2 focus:ring-primario-claro outline-none" placeholder="Latitud" value={formData.latitud} onChange={e => setFormData({...formData, latitud: e.target.value})} />
                <input className="w-full rounded-lg border p-2 focus:ring-2 focus:ring-primario-claro outline-none" placeholder="Longitud" value={formData.longitud} onChange={e => setFormData({...formData, longitud: e.target.value})} />
                <input className="w-full rounded-lg border p-2 focus:ring-2 focus:ring-primario-claro outline-none" placeholder="Ubicación" value={formData.ubicacion_nombre} onChange={e => setFormData({...formData, ubicacion_nombre: e.target.value})} />
              </div>

              {/* Geocodificación opcional: escribe la ubicación y completa las coordenadas */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={manejarBuscarUbicacion}
                  disabled={buscandoUbicacion}
                  className="px-4 py-2 rounded-lg bg-slate-700 text-white text-sm font-semibold hover:bg-slate-800 disabled:opacity-50 transition-colors"
                >
                  {buscandoUbicacion ? 'Buscando...' : 'Buscar coordenadas de la ubicación'}
                </button>
                {avisoUbicacion && (
                  <span className={`text-xs ${avisoUbicacion.tipo === 'ok' ? 'text-exito' : 'text-error'}`}>
                    {avisoUbicacion.texto}
                  </span>
                )}
              </div>

              <div>
                <input
                  className="w-full rounded-lg border p-2 focus:ring-2 focus:ring-primario-claro outline-none"
                  placeholder="Palabras clave (separadas por comas, ej: clima, San Carlos)"
                  value={formData.palabras_clave}
                  onChange={e => setFormData({...formData, palabras_clave: e.target.value})}
                />
                <p className="text-xs text-slate-500 mt-1">Cada palabra clave se guarda en la base de datos y se asocia a la noticia.</p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-slate-50 p-4 rounded-xl border">
                <h3 className="font-semibold mb-3">Imagen de portada</h3>
                <input type="file" onChange={e => setImageFile(e.target.files?.[0] || null)} className="w-full text-sm" />
              </div>

              <div className="flex flex-col gap-3">
                <button type="submit" className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition-colors shadow-lg">
                  {editMode ? 'Actualizar Noticia' : 'Crear Noticia'}
                </button>
                {editMode && <button type="button" onClick={onClose} className="w-full bg-slate-200 text-slate-700 py-2 rounded-lg font-medium">Cancelar</button>}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

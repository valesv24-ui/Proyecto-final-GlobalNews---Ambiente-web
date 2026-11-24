import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { noticiasService } from '../services/noticiasService.js';
import type { Noticia } from '../services/noticiasService.js';
import { categoriasService } from '../services/categoriasService.js';
import type { Categoria } from '../services/categoriasService.js';

export const AdminNewsPage = () => {
  const navigate = useNavigate();
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editMode, setEditMode] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    titulo: '',
    resumen: '',
    contenido: '',
    categoria_id: '',
    autor_id: '',
    ubicacion_nombre: '',
    latitud: '',
    longitud: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [palabras_clave, setPalabrasClave] = useState<string[]>([]);
  const [kwInput, setKwInput] = useState('');
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  const fetchNoticias = async () => {
    try {
      const data = await noticiasService.listar();
      setNoticias(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError('Error al cargar noticias');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategorias = async () => {
    try {
      const data = await categoriasService.listar();
      setCategorias(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNoticias();
    fetchCategorias();
  }, []);

  const handleAddKw = () => {
    if (kwInput.trim()) {
      setPalabrasClave([...palabras_clave, kwInput.trim()]);
      setKwInput('');
    }
  };

  const handleRemoveKw = (kw: string) => {
    setPalabrasClave(palabras_clave.filter(k => k !== kw));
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
    if (imageFile) data.append('imagen', imageFile);
    if (palabras_clave.length > 0) data.append('palabras_clave', JSON.stringify(palabras_clave));

    try {
      if (editMode) {
        await noticiasService.actualizar(editMode, data);
      } else {
        await noticiasService.crear(data);
      }
      navigate('/admin/noticias');
    } catch (err) {
      alert('Error al guardar la noticia');
    }
  };

  const handleEdit = (noticia: Noticia) => {
    setEditMode(noticia.id);
    setFormData({
      titulo: noticia.titulo,
      resumen: noticia.resumen,
      contenido: noticia.contenido,
      categoria_id: noticia.categoria_id.toString(),
      autor_id: noticia.autor_id?.toString() || '',
      ubicacion_nombre: noticia.ubicacion_nombre || '',
      latitud: noticia.latitud?.toString() || '',
      longitud: noticia.longitud?.toString() || '',
    });
    setPalabrasClave([]);
    window.scrollTo(0, 0);
  };

  const handleEliminar = async (id: number) => {
    if (confirm('¿Eliminar esta noticia?')) {
      try {
        await noticiasService.eliminar(id);
        fetchNoticias();
      } catch (err) {
        alert('Error al eliminar');
      }
    }
  };

  if (loading) return <div className="p-8 text-center">Cargando...</div>;
  if (error) return <div className="p-8 text-center text-red-500">{error}</div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">{editMode ? 'Editar Noticia' : 'Nueva Noticia'}</h1>
      
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4 bg-white p-6 rounded-xl shadow-md">
          <input className="w-full rounded-lg border p-2" placeholder="Título" value={formData.titulo} onChange={e => setFormData({...formData, titulo: e.target.value})} required />
          <textarea className="w-full rounded-lg border p-2" placeholder="Resumen" value={formData.resumen} onChange={e => setFormData({...formData, resumen: e.target.value})} required />
          <textarea className="w-full rounded-lg border p-2 h-32" placeholder="Contenido" value={formData.contenido} onChange={e => setFormData({...formData, contenido: e.target.value})} required />
          
          <div className="grid grid-cols-2 gap-4">
            <select className="w-full rounded-lg border p-2" value={formData.categoria_id} onChange={e => setFormData({...formData, categoria_id: e.target.value})} required>
              <option value="">Seleccionar Categoría</option>
              {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
            <input className="w-full rounded-lg border p-2" type="number" placeholder="Autor ID" value={formData.autor_id} onChange={e => setFormData({...formData, autor_id: e.target.value})} />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <input className="w-full rounded-lg border p-2" placeholder="Latitud" value={formData.latitud} onChange={e => setFormData({...formData, latitud: e.target.value})} />
            <input className="w-full rounded-lg border p-2" placeholder="Longitud" value={formData.longitud} onChange={e => setFormData({...formData, longitud: e.target.value})} />
            <input className="w-full rounded-lg border p-2" placeholder="Nombre Ubicación" value={formData.ubicacion_nombre} onChange={e => setFormData({...formData, ubicacion_nombre: e.target.value})} />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium">Imagen de portada</label>
            <input type="file" onChange={e => setImageFile(e.target.files?.[0] || null)} className="w-full" />
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-md">
            <h2 className="text-lg font-semibold mb-4">Palabras Clave</h2>
            <div className="flex gap-2 mb-4">
              <input className="flex-1 rounded-lg border p-2" value={kwInput} onChange={e => setKwInput(e.target.value)} />
              <button type="button" onClick={handleAddKw} className="bg-primary text-white px-3 rounded-lg">Añadir</button>
            </div>
            <div className="flex flex-wrap gap-2">
              {palabras_clave.map(kw => (
                <span key={kw} className="bg-slate-200 px-2 py-1 rounded-full text-xs flex items-center gap-1">
                  {kw} <button type="button" onClick={() => handleRemoveKw(kw)} className="text-red-500 font-bold">x</button>
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <button type="submit" className="w-full bg-primary text-white py-2 rounded-lg font-bold">
              {editMode ? 'Actualizar Noticia' : 'Crear Noticia'}
            </button>
            {editMode && <button type="button" onClick={() => {setEditMode(null); setFormData({titulo:'', resumen:'', contenido:'', categoria_id:'', autor_id:'', ubicacion_nombre:'', latitud:'', longitud:''}); setImageFile(null); setPalabrasClave([]);}} className="w-full bg-slate-500 text-white py-2 rounded-lg">Cancelar</button>}
          </div>
        </div>
      </form>

      <h2 className="text-2xl font-bold mt-12 mb-6">Noticias Publicadas</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {noticias.map(n => (
          <div key={n.id} className="bg-white p-4 rounded-xl shadow-md border">
            <h3 className="font-bold text-lg">{n.titulo}</h3>
            <p className="text-sm text-slate-500 mb-4 line-clamp-2">{n.resumen}</p>
            <div className="flex justify-between items-center">
              <button onClick={() => handleEdit(n)} className="text-primary font-medium">Editar</button>
              <button onClick={() => handleEliminar(n.id)} className="text-red-500">Eliminar</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
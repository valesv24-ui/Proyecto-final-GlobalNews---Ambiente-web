import { Link, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';

/**
 * Barra de navegación.
 * Contiene enlaces condicionales según el rol del usuario.
 */
export default function Navbar() {
  const { usuario, cerrarSesion } = useAuth();
  const navegar = useNavigate();

  function salir() {
    cerrarSesion();
    navegar('/');
  }

  return (
    <header className="bg-primario text-white shadow-md">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="text-2xl font-extrabold tracking-tight hover:opacity-90 transition-opacity">
          GlobalNews
        </Link>
        
        <div className="flex items-center gap-4">
          <Link to="/" className="text-sm font-medium hover:text-secundario transition-colors">
            Inicio
          </Link>

          {usuario && usuario.rol === 'administrador' && (
            <div className="flex gap-4 border-l border-white/20 pl-4">
              <Link to="/admin/noticias" className="text-sm font-medium hover:text-secundario transition-colors">
                Noticias
              </Link>
              <Link to="/admin/categorias" className="text-sm font-medium hover:text-secundario transition-colors">
                Categorías
              </Link>
            </div>
          )}

          {usuario ? (
            <div className="flex items-center gap-4 border-l border-white/20 pl-4">
              <span className="text-sm font-medium">
                {usuario.nombre.split(' ')[0]}
              </span>
              <button 
                type="button" 
                onClick={salir} 
                className="rounded bg-white/15 px-3 py-1 text-sm font-semibold hover:bg-white/25 transition-colors"
              >
                Salir
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link to="/login" className="text-sm font-medium hover:text-secundario transition-colors">
                Entrar
              </Link>
              <Link 
                to="/registro" 
                className="rounded bg-secundario px-3 py-1 text-sm font-semibold text-texto hover:opacity-90 transition-all"
              >
                Unirse
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}

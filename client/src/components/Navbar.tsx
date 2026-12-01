import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Logo } from './Logo';
import { useAuth } from '../hooks/useAuth';
import type { Usuario } from '../types/usuario';

export interface NavLinkItem {
  label: string;
  to: string;
  badge?: string;
}

interface NavbarProps {
  /** Enlaces personalizados. Si se omiten, se generan según el rol del usuario. */
  links?: NavLinkItem[];
}

/**
 * Enlaces del menú según el rol:
 *  - Invitado: solo Inicio.
 *  - Cliente: Inicio y Perfil (ve las noticias creadas desde el Inicio).
 *  - Administrador: Inicio, Categorías, Publicaciones y Perfil.
 *  - Publicitario: Inicio, Publicaciones y Perfil.
 * "Publicaciones" abre la publicidad: para el administrador es la bandeja de
 * revisión (/admin/publicaciones) y para el publicitario sus publicaciones
 * (/publicidad/publicaciones). La gestión de noticias está en el Inicio.
 */
function enlacesPorRol(usuario: Usuario | null): NavLinkItem[] {
  const enlaces: NavLinkItem[] = [{ label: 'Inicio', to: '/' }];

  if (usuario) {
    if (usuario.rol === 'administrador') {
      enlaces.push({ label: 'Categorías', to: '/admin/categorias' });
    }
    if (usuario.rol === 'administrador' || usuario.rol === 'publicitario') {
      enlaces.push({
        label: 'Publicaciones',
        to: usuario.rol === 'administrador' ? '/admin/publicaciones' : '/publicidad/publicaciones',
      });
    }
    enlaces.push({ label: 'Perfil', to: '/perfil' });
  }

  return enlaces;
}

export function Navbar({ links }: NavbarProps) {
  const { usuario, cerrarSesion } = useAuth();
  const navegar = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);

  const enlaces = links ?? enlacesPorRol(usuario);

  const cerrarMenu = () => setMenuAbierto(false);

  function salir() {
    cerrarMenu();
    cerrarSesion();
    navegar('/');
  }

  return (
    <header
      style={{
        backgroundColor: 'var(--color-superficie)',
        borderBottom: '1px solid var(--color-borde)',
        boxShadow: 'var(--sombra-sm)',
        position: 'sticky',
        top: 0,
        zIndex: 40,
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 1rem',
          height: '68px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <Link to="/" onClick={cerrarMenu}>
          <Logo variant="navbar" />
        </Link>

        {/* Navegación escritorio */}
        <nav
          aria-label="Navegación principal"
          className="gn-nav-desktop"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1.25rem',
          }}
        >
          {enlaces.map((item) => (
            <Link
              key={item.to + item.label}
              to={item.to}
              style={{
                fontSize: '0.925rem',
                fontWeight: 500,
                color: 'var(--color-texto)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <span>{item.label}</span>
              {item.badge && (
                <span className="badge-estado badge-info">{item.badge}</span>
              )}
            </Link>
          ))}
        </nav>

        {/* Acciones del usuario (escritorio) */}
        <div
          className="gn-nav-actions"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
          }}
        >
          {usuario ? (
            <button
              type="button"
              onClick={salir}
              style={{
                padding: '0.45rem 0.9rem',
                borderRadius: 'var(--radio-sm)',
                border: '1px solid var(--color-borde)',
                fontSize: '0.875rem',
                fontWeight: 600,
                color: 'var(--color-primario)',
                backgroundColor: 'var(--color-superficie)',
                cursor: 'pointer',
              }}
            >
              Cerrar sesión
            </button>
          ) : (
            <>
              <Link
                to="/login"
                style={{
                  padding: '0.45rem 0.9rem',
                  borderRadius: 'var(--radio-sm)',
                  border: '1px solid var(--color-borde)',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: 'var(--color-primario)',
                  backgroundColor: 'var(--color-superficie)',
                }}
              >
                Iniciar sesión
              </Link>
              <Link
                to="/registro"
                style={{
                  padding: '0.45rem 0.95rem',
                  borderRadius: 'var(--radio-sm)',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: '#ffffff',
                  backgroundColor: 'var(--color-primario)',
                }}
              >
                Registrarse
              </Link>
            </>
          )}
        </div>

        {/* Botón hamburguesa (móvil) */}
        <button
          type="button"
          className="gn-nav-toggle"
          aria-expanded={menuAbierto}
          aria-controls="menu-movil-globalnews"
          aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setMenuAbierto((prev) => !prev)}
          style={{
            display: 'none',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            borderRadius: 'var(--radio-sm)',
            border: '1px solid var(--color-borde)',
            backgroundColor: 'var(--color-superficie)',
            color: 'var(--color-primario)',
            cursor: 'pointer',
          }}
        >
          <span style={{ fontSize: '1.25rem', lineHeight: 1 }}>
            {menuAbierto ? '✕' : '☰'}
          </span>
        </button>
      </div>

      {/* Menú desplegable móvil */}
      {menuAbierto && (
        <div
          id="menu-movil-globalnews"
          style={{
            borderTop: '1px solid var(--color-borde)',
            backgroundColor: 'var(--color-superficie)',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
          }}
        >
          {enlaces.map((item) => (
            <Link
              key={item.to + item.label}
              to={item.to}
              onClick={cerrarMenu}
              style={{
                padding: '0.5rem 0.25rem',
                fontSize: '0.95rem',
                fontWeight: 500,
                color: 'var(--color-texto)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid var(--color-superficie-alt)',
              }}
            >
              <span>{item.label}</span>
              {item.badge && (
                <span className="badge-estado badge-info">{item.badge}</span>
              )}
            </Link>
          ))}

          <div
            className="gn-nav-actions"
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0.65rem',
              marginTop: '0.25rem',
            }}
          >
            {usuario ? (
              <button
                type="button"
                onClick={salir}
                style={{
                  gridColumn: '1 / -1',
                  textAlign: 'center',
                  padding: '0.55rem 0.75rem',
                  borderRadius: 'var(--radio-sm)',
                  border: '1px solid var(--color-borde)',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  color: 'var(--color-primario)',
                  backgroundColor: 'var(--color-superficie)',
                  cursor: 'pointer',
                }}
              >
                Cerrar sesión
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={cerrarMenu}
                  style={{
                    textAlign: 'center',
                    padding: '0.55rem 0.75rem',
                    borderRadius: 'var(--radio-sm)',
                    border: '1px solid var(--color-borde)',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: 'var(--color-primario)',
                  }}
                >
                  Iniciar sesión
                </Link>
                <Link
                  to="/registro"
                  onClick={cerrarMenu}
                  style={{
                    textAlign: 'center',
                    padding: '0.55rem 0.75rem',
                    borderRadius: 'var(--radio-sm)',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: '#ffffff',
                    backgroundColor: 'var(--color-primario)',
                  }}
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .gn-nav-desktop {
            display: none !important;
          }
          .gn-nav-actions {
            display: none !important;
          }
          #menu-movil-globalnews .gn-nav-actions {
            display: grid !important;
          }
          .gn-nav-toggle {
            display: inline-flex !important;
          }
        }
      `}</style>
    </header>
  );
}

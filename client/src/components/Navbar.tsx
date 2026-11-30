import { useState } from 'react';
import { Logo } from './Logo';

export interface NavLinkItem {
  label: string;
  href: string;
  badge?: string;
}

interface NavbarProps {
  links?: NavLinkItem[];
}

const ENLACES_PROVISIONALES: NavLinkItem[] = [
  { label: 'Inicio', href: '#inicio' },
  { label: 'Categorías', href: '#categorias' },
  { label: 'Publicidad', href: '#publicidad', badge: 'Pauta' },
  { label: 'Panel Admin', href: '#admin' },
];

export function Navbar({ links = ENLACES_PROVISIONALES }: NavbarProps) {
  const [menuAbierto, setMenuAbierto] = useState(false);

  const cerrarMenu = () => setMenuAbierto(false);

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
        <a href="#inicio" onClick={cerrarMenu}>
          <Logo variant="navbar" />
        </a>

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
          {links.map((item) => (
            <a
              key={item.href + item.label}
              href={item.href}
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
            </a>
          ))}
        </nav>

        {/* Acciones provisionales (escritorio) */}
        <div
          className="gn-nav-actions"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
          }}
        >
          <a
            href="#login-provisional"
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
          </a>
          <a
            href="#registro-provisional"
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
          </a>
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
          {links.map((item) => (
            <a
              key={item.href + item.label}
              href={item.href}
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
            </a>
          ))}

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0.65rem',
              marginTop: '0.25rem',
            }}
          >
            <a
              href="#login-provisional"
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
            </a>
            <a
              href="#registro-provisional"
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
            </a>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .gn-nav-desktop,
          .gn-nav-actions {
            display: none !important;
          }
          .gn-nav-toggle {
            display: inline-flex !important;
          }
        }
      `}</style>
    </header>
  );
}

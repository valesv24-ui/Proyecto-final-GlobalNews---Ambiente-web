import { Logo } from './Logo';

export function Footer() {
  const anioActual = new Date().getFullYear();

  return (
    <footer
      style={{
        backgroundColor: 'var(--color-footer-bg)',
        color: 'var(--color-footer-texto)',
        borderTop: '1px solid var(--color-footer-borde)',
        marginTop: 'auto',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '2.5rem 1rem 1.5rem',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '2rem',
            paddingBottom: '2rem',
            borderBottom: '1px solid var(--color-footer-borde)',
          }}
        >
          {/* Marca */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <Logo variant="footer" showTagline />
            <p style={{ margin: 0, fontSize: '0.875rem', lineHeight: 1.6 }}>
              Portal de noticias, cobertura regional y soluciones de pauta comercial
              para marcas y lectores.
            </p>
          </div>

          {/* Secciones */}
          <div>
            <h3
              style={{
                margin: '0 0 0.75rem',
                fontSize: '0.875rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: '#ffffff',
              }}
            >
              Secciones
            </h3>
            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                fontSize: '0.875rem',
              }}
            >
              <li>
                <a href="#inicio">Portada</a>
              </li>
              <li>
                <a href="#categorias">Categorías</a>
              </li>
              <li>
                <a href="#buscar">Búsqueda avanzada</a>
              </li>
            </ul>
          </div>

          {/* Publicidad y cuenta */}
          <div>
            <h3
              style={{
                margin: '0 0 0.75rem',
                fontSize: '0.875rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: '#ffffff',
              }}
            >
              Publicidad y cuenta
            </h3>
            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                fontSize: '0.875rem',
              }}
            >
              <li>
                <a href="#paquetes">Paquetes de pauta</a>
              </li>
              <li>
                <a href="#login-provisional">Acceso usuarios</a>
              </li>
              <li>
                <a href="#registro-provisional">Crear cuenta</a>
              </li>
            </ul>
          </div>
        </div>

        <div
          style={{
            paddingTop: '1.25rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            fontSize: '0.8125rem',
            color: '#94a3b8',
          }}
        >
          <span>© {anioActual} GlobalNews. Todos los derechos reservados.</span>
          <span>Diseño base de identidad visual y layout</span>
        </div>
      </div>
    </footer>
  );
}

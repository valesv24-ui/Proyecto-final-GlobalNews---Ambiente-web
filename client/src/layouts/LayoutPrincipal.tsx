import { Outlet } from 'react-router';
import { Navbar, type NavLinkItem } from '../components/Navbar';
import { Footer } from '../components/Footer';

interface LayoutPrincipalProps {
  navLinks?: NavLinkItem[];
}

export function LayoutPrincipal({ navLinks }: LayoutPrincipalProps) {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--color-fondo)',
      }}
    >
      <Navbar links={navLinks} />

      <main
        style={{
          flex: 1,
          width: '100%',
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '1.5rem 1rem',
        }}
      >
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

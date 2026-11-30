import type { ReactNode } from 'react';
import { Navbar, type NavLinkItem } from '../components/Navbar';
import { Footer } from '../components/Footer';

interface LayoutPrincipalProps {
  children: ReactNode;
  navLinks?: NavLinkItem[];
}

export function LayoutPrincipal({ children, navLinks }: LayoutPrincipalProps) {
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
        {children}
      </main>

      <Footer />
    </div>
  );
}

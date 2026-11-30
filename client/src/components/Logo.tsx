interface LogoProps {
  variant?: 'navbar' | 'footer';
  showTagline?: boolean;
  className?: string;
}

export function Logo({
  variant = 'navbar',
  showTagline = false,
  className = '',
}: LogoProps) {
  const isFooter = variant === 'footer';
  const primaryFill = isFooter ? '#38BDF8' : '#0F2942';
  const accentFill = isFooter ? '#F59E0B' : '#0284C7';
  const textFill = isFooter ? '#F8FAFC' : '#0F2942';
  const subTextFill = isFooter ? '#94A3B8' : '#475569';

  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
      aria-label="GlobalNews"
    >
      <svg
        width={isFooter ? 36 : 32}
        height={isFooter ? 36 : 32}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="10"
          fill={primaryFill}
          fillOpacity={isFooter ? 0.18 : 1}
          stroke={primaryFill}
          strokeWidth="1.5"
        />
        <circle
          cx="20"
          cy="20"
          r="10"
          stroke={isFooter ? '#E2E8F0' : '#FFFFFF'}
          strokeWidth="1.75"
        />
        <ellipse
          cx="20"
          cy="20"
          rx="4.8"
          ry="10"
          stroke={isFooter ? '#E2E8F0' : '#FFFFFF'}
          strokeWidth="1.5"
        />
        <line
          x1="10"
          y1="20"
          x2="30"
          y2="20"
          stroke={isFooter ? '#E2E8F0' : '#FFFFFF'}
          strokeWidth="1.5"
        />
        <circle cx="29" cy="11" r="4.2" fill={accentFill} />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          style={{ color: textFill }}
          className={`font-bold tracking-tight ${
            isFooter ? 'text-xl' : 'text-lg sm:text-xl'
          }`}
        >
          Global<span style={{ color: accentFill }}>News</span>
        </span>
        {showTagline && (
          <span
            style={{ color: subTextFill }}
            className="text-[11px] font-medium tracking-wide mt-1"
          >
            Información clara y verificada
          </span>
        )}
      </span>
    </span>
  );
}

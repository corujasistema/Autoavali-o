import React from 'react';

interface FaetecLogoProps {
  variant?: 'color' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

/**
 * Crisp inline vector identity for FAETEC (Fundação de Apoio à Escola Técnica — RJ).
 * Renders without external network dependencies for instant mobile-first paint.
 */
export const FaetecLogo: React.FC<FaetecLogoProps> = ({
  variant = 'color',
  size = 'md',
  showTagline = false,
  className = '',
}) => {
  const isLight = variant === 'light';

  const iconSize =
    size === 'lg' ? 48 : size === 'sm' ? 30 : 34;

  const textSizeClass =
    size === 'lg'
      ? 'text-2xl sm:text-3xl tracking-tight'
      : size === 'sm'
        ? 'text-[15px] tracking-tight'
        : 'text-lg tracking-tight';

  const wordmarkColor = isLight ? 'text-white' : 'text-[#00236f]';
  const rjColor = isLight ? 'text-[#90a8ff]' : 'text-[#215aba]';
  const taglineColor = isLight ? 'text-[#dce1ff]' : 'text-[#444651]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <img
        src="/assets/aistudio/logo_faeterj_6a508b7b.jpg"
        alt="Logo FAETERJ-Rio"
        width={iconSize}
        height={iconSize}
        style={{ width: iconSize, height: iconSize }}
        className={`shrink-0 object-contain ${
          isLight
            ? 'rounded-xl bg-white p-0.5 shadow-sm'
            : 'rounded-lg bg-white'
        }`}
      />

      <span className="flex flex-col items-start text-left leading-none min-w-0">
        <span className={`font-display font-extrabold whitespace-nowrap ${textSizeClass} ${wordmarkColor}`}>
          FAETEC<span className={`font-semibold ml-1 text-[0.72em] ${rjColor}`}>RJ</span>
        </span>
        {showTagline && (
          <span className={`text-[11px] font-medium mt-1 tracking-normal whitespace-nowrap ${taglineColor}`}>
            FAETERJ-Rio · Educação Superior Tecnológica
          </span>
        )}
      </span>
    </span>
  );
};

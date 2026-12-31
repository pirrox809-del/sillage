import * as React from 'react';
import { cn } from '../../lib/utils';
import './liquid-glass-button.css';

export type LiquidButtonVariant = 'primary' | 'outline' | 'brass' | 'ghost';
export type LiquidButtonSize = 'sm' | 'md' | 'lg' | 'icon';

type PropsBase = Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'className'> & {
  className?: string;
};

export interface LiquidButtonProps extends PropsBase {
  /** Tinta del vetro: `primary` (inchiostro), `outline` (chiaro), `brass` (ottone), `ghost` (testo). */
  variant?: LiquidButtonVariant;
  /** `icon` produce un bottone tondo da icona. */
  size?: LiquidButtonSize;
  /** Se presente, il componente viene reso come link `<a>`. */
  href?: string;
}

const CLASSI_VARIANTE: Record<LiquidButtonVariant, string> = {
  primary: 'btn-primary',
  outline: 'btn-outline',
  brass: 'btn-brass',
  ghost: 'btn-ghost',
};

const CLASSI_TAGLIA: Record<LiquidButtonSize, string> = {
  sm: 'btn-sm',
  md: '',
  lg: 'btn-lg',
  icon: 'icon-btn',
};

/**
 * Liquid Glass Button — adattamento per Sillage del componente di @designali-in
 * (Ali Imam, 21st.dev). Riusa il sistema di bottoni del sito (`btn`, varianti e
 * `btn-sm`/`btn-lg`), a cui `liquid-glass-button.css` applica velo e bordi di
 * vetro con il filtro SVG `#container-glass`; nessuna dipendenza da Radix Slot
 * o class-variance-authority. Con `href` diventa un link, altrimenti un button.
 */
export function LiquidButton({
  variant = 'outline',
  size = 'md',
  href,
  className,
  children,
  type = 'button',
  ...rest
}: LiquidButtonProps) {
  const classi = cn(
    size === 'icon' ? 'icon-btn' : CLASSI_VARIANTE[variant],
    CLASSI_TAGLIA[size],
    className,
  );

  if (href !== undefined) {
    return (
      <a href={href} className={classi} {...(rest as React.AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} className={classi} {...rest}>
      {children}
    </button>
  );
}

/**
 * Filtro SVG del vetro liquido: turbolenza + spostamento + sfocatura.
 * Va montato una sola volta nell'app; i bottoni lo richiamano via CSS
 * (`backdrop-filter: url("#container-glass")`).
 */
export function GlassFilter() {
  return (
    <svg className="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden="true" focusable="false">
      <defs>
        <filter id="container-glass" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.05 0.05"
            numOctaves="1"
            seed="1"
            result="turbulence"
          />
          <feGaussianBlur in="turbulence" stdDeviation="2" result="blurredNoise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="blurredNoise"
            scale="70"
            xChannelSelector="R"
            yChannelSelector="B"
            result="displaced"
          />
          <feGaussianBlur in="displaced" stdDeviation="4" result="finalBlur" />
          <feComposite in="finalBlur" in2="finalBlur" operator="over" />
        </filter>
      </defs>
    </svg>
  );
}

export default LiquidButton;

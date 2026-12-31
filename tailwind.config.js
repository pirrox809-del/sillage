/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        paper: 'rgb(var(--c-paper) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
        raised: 'rgb(var(--c-raised) / <alpha-value>)',
        ink: 'rgb(var(--c-ink) / <alpha-value>)',
        muted: 'rgb(var(--c-muted) / <alpha-value>)',
        line: 'rgb(var(--c-line) / <alpha-value>)',
        brass: 'rgb(var(--c-brass) / <alpha-value>)',
        gold: 'rgb(var(--c-gold) / <alpha-value>)',
        'gold-hi': 'rgb(var(--c-gold-hi) / <alpha-value>)',
        'gold-deep': 'rgb(var(--c-gold-deep) / <alpha-value>)',
        sage: 'rgb(var(--c-sage) / <alpha-value>)',
        amber: 'rgb(var(--c-amber) / <alpha-value>)',
        wine: 'rgb(var(--c-wine) / <alpha-value>)',
      },
      fontFamily: {
        display: [
          '"Fraunces"',
          '"Cormorant Garamond"',
          '"Noto Sans Arabic"',
          '"Noto Sans JP"',
          '"Noto Sans SC"',
          'Georgia',
          'serif',
        ],
        sans: [
          '"Inter"',
          '"Noto Sans Arabic"',
          '"Noto Sans JP"',
          '"Noto Sans SC"',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'sans-serif',
        ],
      },
      boxShadow: {
        soft: '0 1px 2px rgb(var(--c-shadow) / 0.05), 0 12px 32px -12px rgb(var(--c-shadow) / 0.18)',
        lift: '0 2px 4px rgb(var(--c-shadow) / 0.06), 0 22px 48px -18px rgb(var(--c-shadow) / 0.28)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        mist: {
          '0%, 100%': { transform: 'translateY(0) scale(1)', opacity: '0.55' },
          '50%': { transform: 'translateY(-8px) scale(1.06)', opacity: '0.8' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.45s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fadeIn 0.3s ease both',
        mist: 'mist 7s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

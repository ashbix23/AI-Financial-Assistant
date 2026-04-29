/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#070b14',
          900: '#0b1220',
          800: '#111a2e',
          700: '#1a2440',
          600: '#243056',
        },
        emerald: {
          accent: '#34d399',
          glow: '#10b981',
        },
        gold: {
          accent: '#f5c451',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(52, 211, 153, 0.2), 0 8px 32px -8px rgba(52, 211, 153, 0.25)',
      },
    },
  },
  plugins: [],
};

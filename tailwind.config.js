/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        titan: {
          bg: 'rgb(var(--t-bg) / <alpha-value>)',
          card: 'rgb(var(--t-card) / <alpha-value>)',
          text: 'rgb(var(--t-text) / <alpha-value>)',
          sub: 'rgb(var(--t-sub) / <alpha-value>)',
          border: 'rgb(var(--t-border) / <alpha-value>)',
          accent: 'rgb(var(--t-accent) / <alpha-value>)',
          accentSoft: 'rgb(var(--t-accent-soft) / <alpha-value>)',
          success: 'rgb(var(--t-success) / <alpha-value>)',
          successSoft: 'rgb(var(--t-success-soft) / <alpha-value>)',
          warn: 'rgb(var(--t-warn) / <alpha-value>)',
          warnSoft: 'rgb(var(--t-warn-soft) / <alpha-value>)',
          danger: 'rgb(var(--t-danger) / <alpha-value>)',
          dangerSoft: 'rgb(var(--t-danger-soft) / <alpha-value>)',
          navy: 'rgb(var(--t-navy) / <alpha-value>)',
          gold: 'rgb(var(--t-gold) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

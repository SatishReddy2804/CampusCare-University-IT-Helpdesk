/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: ['class', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        cc: {
          bg: 'var(--cc-bg)',
          'bg-secondary': 'var(--cc-bg-secondary)',
          surface: 'var(--cc-surface)',
          elevated: 'var(--cc-elevated)',
          text: 'var(--cc-text)',
          muted: 'var(--cc-text-muted)',
          border: 'var(--cc-border)',
          primary: 'var(--cc-primary)',
          'primary-hover': 'var(--cc-primary-hover)',
          'primary-soft': 'var(--cc-primary-soft)',
          secondary: 'var(--cc-secondary)',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        card: 'var(--cc-shadow-card)',
        elevated: 'var(--cc-shadow-elevated)',
      },
    },
  },
  plugins: [],
};

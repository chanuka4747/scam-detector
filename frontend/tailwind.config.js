/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Noto Sans',
          'Noto Sans Sinhala',
          'Arial',
          'sans-serif',
        ],
      },
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#dbe7ff',
          200: '#bcd2ff',
          300: '#8fb0ff',
          400: '#5b86f7',
          500: '#3563eb',
          600: '#1d4ed8',
          700: '#1e40af',
          800: '#1e3a8a',
          900: '#172554',
          950: '#0a1430',
        },
        ink: {
          800: '#0d1b3e',
          900: '#08122b',
          950: '#04091a',
        },
      },
      boxShadow: {
        card: '0 24px 50px -20px rgb(13 34 95 / 0.28), 0 6px 18px -8px rgb(13 34 95 / 0.14)',
        'card-dark':
          '0 24px 50px -18px rgb(0 0 0 / 0.65), 0 6px 18px -8px rgb(0 0 0 / 0.5)',
        glow: '0 14px 34px -10px rgb(37 99 235 / 0.65), 0 4px 12px -4px rgb(79 70 229 / 0.5)',
        'glow-sm': '0 8px 22px -8px rgb(37 99 235 / 0.55)',
        chip: '0 4px 14px -6px rgb(13 34 95 / 0.25)',
      },
      animation: {
        'fade-slide': 'fadeSlide 0.55s cubic-bezier(0.22, 1, 0.36, 1) both',
        'pop-in': 'popIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) both',
        'float-slow': 'floatSlow 9s ease-in-out infinite',
        'float-slower': 'floatSlow 13s ease-in-out infinite reverse',
        'pulse-soft': 'pulseSoft 2.4s ease-in-out infinite',
      },
      keyframes: {
        fadeSlide: {
          from: { opacity: '0', transform: 'translateY(14px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        popIn: {
          from: { opacity: '0', transform: 'scale(0.96) translateY(6px)' },
          to: { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0) scale(1)' },
          '50%': { transform: 'translate3d(18px, -14px, 0) scale(1.08)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.45' },
        },
      },
    },
  },
  plugins: [],
};

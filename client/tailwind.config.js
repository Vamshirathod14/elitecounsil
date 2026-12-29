/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#102C50',
          light: '#1B3F6B',
          dark: '#0A1E38',
        },
        gold: {
          DEFAULT: '#C5A052',
          light: '#DFC48B',
          dark: '#A6833A',
        },
        ivory: '#F8F6EC',
        ink: '#17243A',
        muted: '#6B7280',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(16, 44, 80, 0.06), 0 8px 24px rgba(16, 44, 80, 0.04)',
        elevated: '0 12px 40px rgba(16, 44, 80, 0.12)',
      },
    },
  },
  plugins: [],
};

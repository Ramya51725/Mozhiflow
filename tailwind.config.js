/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        indigoDeep: '#1E1B4B',
        indigoMid: '#312E81',
        violetBrand: '#7C3AED',
        violetSoft: '#A78BFA',
        mintAccent: '#10B981',
        mintSoft: '#D1FAE5',
        surfaceLav: '#F7F5FC'
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Tamil', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'Noto Sans Tamil', 'system-ui', 'sans-serif'],
        tamil: ['Noto Sans Tamil', 'Inter', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: '0 8px 30px rgba(30, 27, 75, 0.06)',
        card: '0 14px 40px rgba(49, 46, 129, 0.08)',
        glow: '0 10px 28px rgba(124, 58, 237, 0.28)'
      }
    }
  },
  plugins: []
};

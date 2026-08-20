/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#eef9f4',
          100: '#d6f0e4',
          200: '#b0e1cc',
          300: '#7dcaac',
          400: '#48ab87',
          500: '#2d9070',
          600: '#20745a',
          700: '#1b5e49',
          800: '#194b3b',
          900: '#163e31',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

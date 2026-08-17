/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bmkg: {
          dark: '#05070d',
          card: '#0a0e17',
          border: '#1a2233',
          accent: '#0ea5e9',
        }
      }
    },
  },
  plugins: [],
}
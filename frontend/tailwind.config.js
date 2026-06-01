/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fff1eb',
          100: '#ffd9c7',
          200: '#ffb392',
          300: '#ff8d5d',
          400: '#f56d34',
          500: '#d95720',
          600: '#b64618',
          700: '#8f3512',
          800: '#6b270d',
          900: '#4b1b09',
        },
        secondary: {
          50: '#e9f7f5',
          100: '#c8ebe6',
          200: '#96d9cf',
          300: '#63c7b8',
          400: '#39b4a2',
          500: '#1f9584',
          600: '#18786b',
          700: '#125d53',
          800: '#0c443d',
          900: '#082f2b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'serif'],
      },
    },
  },
  plugins: [],
};

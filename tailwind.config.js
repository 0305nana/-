
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        suda: {
          red: '#991b1b',
          paper: '#fdf6e3',
        }
      }
    },
  },
  plugins: [],
}

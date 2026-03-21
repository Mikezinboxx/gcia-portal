/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gcia: {
          green: '#10b981',
          dark: '#0a0a0a',
          card: '#141414',
          border: '#262626',
          sidebar: '#111111',
          hover: '#1a1a1a',
        }
      }
    },
  },
  plugins: [],
}

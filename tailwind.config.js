/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-title)', '"Gratelos Display"', '"Fredoka"', 'cursive', 'sans-serif'],
        body: ['var(--font-body)', '"DFVN Boris"', '"Quicksand"', 'sans-serif'],
      },
      colors: {
        skyPastel: '#AEE6FF',
        meadowLight: '#8CE265',
        meadowDark: '#59C345',
        sunYellow: '#FFE15D',
        coralCard: '#FF7B7B',
        mintCard: '#6EE7B7',
        lavenderCard: '#C4B5FD',
        peachCard: '#FDBA74',
        aquaCard: '#67E8F9',
        lemonCard: '#FDE047',
      },
      boxShadow: {
        'toy': '0 6px 0 rgba(0, 0, 0, 0.14), 0 10px 20px rgba(0, 0, 0, 0.08)',
        'toy-sm': '0 4px 0 rgba(0, 0, 0, 0.12)',
        'toy-pressed': '0 2px 0 rgba(0, 0, 0, 0.15)',
      }
    },
  },
  plugins: [],
}

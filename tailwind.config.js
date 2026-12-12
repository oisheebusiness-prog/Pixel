/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        pixel: ['"Pixelify Sans"', '"VT323"', 'monospace'],
        vt: ['"VT323"', 'monospace'],
        retro: ['"VT323"', '"Courier New"', 'monospace'],
      },
      colors: {
        parchment: {
          light: '#f7dcb2',
          DEFAULT: '#f3c48f',
          dark: '#db9d62',
          border: '#6f3c2b',
        },
        ink: {
          light: '#5d3527',
          DEFAULT: '#422218',
          dark: '#2d140e',
        },
        wood: {
          dark: '#1e110c',
          DEFAULT: '#2c1912',
          light: '#4d2d1d',
        }
      },
      keyframes: {
        'sunlight-breathe': {
          '0%, 100%': {
            opacity: '0.45',
            transform: 'translate(0px, 0px) scale(1)',
          },
          '50%': {
            opacity: '0.78',
            transform: 'translate(-8px, 6px) scale(1.03)',
          },
        },
        'candle-flicker': {
          '0%, 100%': {
            opacity: '0.6',
            filter: 'drop-shadow(0 0 12px rgba(255, 140, 40, 0.65))',
          },
          '33%': {
            opacity: '0.8',
            filter: 'drop-shadow(0 0 18px rgba(255, 170, 60, 0.85))',
          },
          '66%': {
            opacity: '0.55',
            filter: 'drop-shadow(0 0 10px rgba(240, 110, 30, 0.55))',
          },
        },
        'leaf-sway': {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '50%': { transform: 'rotate(1.5deg)' },
        }
      },
      animation: {
        'sunlight': 'sunlight-breathe 9s ease-in-out infinite',
        'candle': 'candle-flicker 4s ease-in-out infinite',
        'sway': 'leaf-sway 6s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}

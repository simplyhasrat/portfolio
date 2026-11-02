/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#F7F1E5',
          50: '#FDFCF9',
          100: '#FAF6EE',
          200: '#F7F1E5',
          300: '#EFE5D2',
        },
        sage: {
          light: '#DCE6D5',
          medium: '#B8CDB0',
          deep: '#82977E',
          dark: '#586A55',
        },
        dustypink: {
          light: '#F5DCE2',
          DEFAULT: '#E9BFC8',
          hover: '#DFABBA',
        },
        rose: {
          muted: '#B98791',
          deep: '#94636D',
        },
        charcoal: {
          soft: '#353B35',
          muted: '#5A625A',
          faint: '#879187',
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        editorial: ['"Cormorant Garamond"', '"Playfair Display"', 'serif'],
      },
      animation: {
        'float-slow': 'float 6s ease-in-out infinite',
        'float-reverse': 'floatRev 7s ease-in-out infinite',
        'pulse-subtle': 'pulseSubtle 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-12px) rotate(2deg)' },
        },
        floatRev: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(12px) rotate(-2deg)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.04)' },
        }
      },
      boxShadow: {
        'soft-botanical': '0 10px 30px -10px rgba(130, 151, 126, 0.15)',
        'card-elevated': '0 20px 40px -15px rgba(53, 59, 53, 0.07)',
        'glass': '0 8px 32px 0 rgba(130, 151, 126, 0.12)',
        'pink-glow': '0 8px 25px -4px rgba(233, 191, 200, 0.45)',
      }
    },
  },
  plugins: [],
}


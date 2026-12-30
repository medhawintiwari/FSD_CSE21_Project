/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Geist', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        bg: {
          primary: '#090909',
          secondary: '#111111',
          card: '#161616',
          elevated: '#1C1C1C',
        },
        border: {
          subtle: '#262626',
          hover: '#333333',
        },
        ink: {
          primary: '#F5F5F5',
          secondary: '#929292',
          muted: '#5F5F5F',
        },
        gold: {
          DEFAULT: '#C5A46D',
          soft: 'rgba(197, 164, 109, 0.12)',
        },
        status: {
          success: '#70C99A',
          danger: '#E47777',
          warning: '#C5A46D',
        },
      },
      borderRadius: {
        card: '12px',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-up': 'fadeUp 0.28s cubic-bezier(0.22, 1, 0.36, 1) forwards',
        shimmer: 'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
};

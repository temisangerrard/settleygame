module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        background: {
          light: '#EDE9FF',
          dark: '#111827',
        },
        surface: {
          light: '#FFFFFF',
          dark: 'from-purple-900 to-gray-900',
        }
      },
      keyframes: {
        shine: {
          to: {
            transform: 'translateX(200%)',
          },
        }
      },
      animation: {
        'shine': 'shine 3s infinite',
        'shine-hover': 'shine 1.5s',
      }
    },
  },
  plugins: [],
}

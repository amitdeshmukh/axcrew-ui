import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eefaff',
          100: '#d9f1ff',
          200: '#b7e6ff',
          300: '#89d6ff',
          400: '#54bdff',
          500: '#2aa3ff',
          600: '#0f86e6',
          700: '#0966b4',
          800: '#0c4f89',
          900: '#0e416f',
        },
      },
      boxShadow: {
        soft: '0 1px 2px 0 rgb(0 0 0 / 0.04), 0 4px 8px -2px rgb(0 0 0 / 0.06)',
        card: '0 2px 6px -1px rgb(0 0 0 / 0.07), 0 8px 20px -4px rgb(0 0 0 / 0.08)'
      },
      borderRadius: {
        xl: '0.875rem',
      },
    },
  },
  plugins: [],
} satisfies Config



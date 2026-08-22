/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: '#0B0F19',
          elevated: '#111827',
          surface: '#1F293D',
          border: '#374151',
          subtle: '#1E293B',
        },
        income: {
          DEFAULT: '#10B981',
          light: '#34D399',
          dark: '#059669',
          surface: 'rgba(16, 185, 129, 0.12)',
        },
        expense: {
          DEFAULT: '#F43F5E',
          light: '#FB7185',
          dark: '#E11D48',
          surface: 'rgba(244, 63, 94, 0.12)',
        },
        brand: {
          DEFAULT: '#6366F1',
          light: '#818CF8',
          dark: '#4F46E5',
          surface: 'rgba(99, 102, 241, 0.12)',
        },
        warning: {
          DEFAULT: '#F59E0B',
          light: '#FBBF24',
          surface: 'rgba(245, 158, 11, 0.12)',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'glow-income': '0 0 20px -5px rgba(16, 185, 129, 0.3)',
        'glow-expense': '0 0 20px -5px rgba(244, 63, 94, 0.3)',
        'glow-brand': '0 0 20px -5px rgba(99, 102, 241, 0.3)',
      }
    },
  },
  plugins: [],
}

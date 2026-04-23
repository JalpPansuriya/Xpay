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
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#EBF0FF',
          100: '#D6E0FF',
          200: '#ADC1FF',
          300: '#85A3FF',
          400: '#5C84FF',
          500: '#3861FB',
          600: '#2D4EC9',
          700: '#223B97',
          800: '#172864',
          900: '#0B1432',
        },
        surface: {
          light: '#F8FAFD',
          DEFAULT: '#FFFFFF',
          dark: '#0B0E11',
          'dark-2': '#171924',
          'dark-3': '#1E2329',
          'dark-4': '#2B3139',
        },
        up: {
          DEFAULT: '#16C784',
          light: '#E8F9F1',
        },
        down: {
          DEFAULT: '#EA3943',
          light: '#FDECEE',
        },
        border: {
          DEFAULT: '#EFF2F5',
          dark: '#2B3139',
        },
        text: {
          primary: '#222531',
          secondary: '#616E85',
          tertiary: '#A1A7BB',
          'dark-primary': '#EAECEF',
          'dark-secondary': '#848E9C',
        },
      },
      maxWidth: {
        'screen-xl': '1280px',
      },
      fontSize: {
        'xxs': ['0.625rem', { lineHeight: '0.875rem' }],
      },
    },
  },
  plugins: [],
}

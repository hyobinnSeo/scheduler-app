/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Noto Sans KR', 'sans-serif'],
      },
      colors: {
        google: {
          blue: '#1a73e8',
          'blue-light': '#e8f0fe',
          red: '#ea4335',
          yellow: '#fbbc04',
          green: '#34a853',
          gray: '#5f6368',
          'gray-light': '#f1f3f4',
        },
        pastel: {
          yellow: '#fff9c4',
          pink: '#fce4ec',
          blue: '#e3f2fd',
          green: '#e8f5e9',
          purple: '#f3e5f5',
          orange: '#fff3e0',
          teal: '#e0f2f1',
          indigo: '#e8eaf6',
          gray: '#f5f5f5',
        }
      }
    },
  },
  plugins: [],
}


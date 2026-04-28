/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          50:  '#f5f7fa',
          100: '#e9eef5',
          200: '#cdd5e0',
          300: '#a4b0c2',
          400: '#6f7e94',
          500: '#4b5970',
          600: '#34405a',
          700: '#222c44',
          800: '#141b30',
          900: '#0a0f1f',
        },
        accent: {
          400: '#7c5cff',
          500: '#6a46f5',
          600: '#5836d6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        'soft': '0 6px 24px -8px rgba(20,27,48,.18)',
      },
    },
  },
  plugins: [],
}

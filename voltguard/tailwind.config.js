/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Rajdhani', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Chakra Petch', 'ui-monospace', 'monospace']
      },
      colors: {
        volt: {
          cyan: '#00f2fe',
          violet: '#9d4edd',
          navy: '#06080f'
        }
      },
      boxShadow: {
        glow: '0 0 24px rgba(0, 242, 254, 0.35)'
      }
    }
  },
  plugins: []
};

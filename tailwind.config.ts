/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
content: [
  './app/**/*.{js,ts,jsx,tsx,mdx}',
  './components/**/*.{js,ts,jsx,tsx,mdx}',
  './pages/**/*.{js,ts,jsx,tsx,mdx}',
],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-rajdhani)', 'sans-serif'],
        display: ['var(--font-orbitron)', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'monospace'],
      },
      colors: {
        // Steam-inspired dark palette
        steam: {
          bg: '#1b2838',
          surface: '#16202d',
          card: '#1e2d3d',
          border: '#2a475e',
          accent: '#66c0f4',
          'accent-dark': '#1a9fff',
          gold: '#c7b347',
          green: '#4dcc4e',
          red: '#e74c3c',
          muted: '#8f98a0',
          text: '#c6d4df',
        },
      },
      backgroundImage: {
        'steam-gradient': 'linear-gradient(135deg, #1b2838 0%, #16202d 50%, #0e1821 100%)',
        'card-gradient': 'linear-gradient(180deg, #1e2d3d 0%, #16202d 100%)',
        'accent-gradient': 'linear-gradient(90deg, #66c0f4 0%, #1a9fff 100%)',
        'gold-gradient': 'linear-gradient(90deg, #c7b347 0%, #f5d96b 100%)',
      },
      boxShadow: {
        'steam': '0 0 20px rgba(102, 192, 244, 0.15)',
        'card': '0 4px 24px rgba(0, 0, 0, 0.4)',
        'glow': '0 0 30px rgba(102, 192, 244, 0.3)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(102, 192, 244, 0.15)' },
          '50%': { boxShadow: '0 0 30px rgba(102, 192, 244, 0.35)' },
        },
      },
    },
  },
  plugins: [],
}
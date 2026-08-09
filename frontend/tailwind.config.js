/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        fin: {
          dark: '#0A0E17',
          surface: '#111827',
          card: '#1F2937',
          cardBorder: '#374151',
          accent: '#10B981', // Cyber Emerald Green
          accentGlow: 'rgba(16, 185, 129, 0.25)',
          warning: '#F59E0B', // Amber
          danger: '#EF4444', // Red Threat
          navy: '#0F172A',
          cyan: '#06B6D4'
        }
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan-laser': 'scanLaser 2.5s ease-in-out infinite',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite alternate',
        'float': 'float 6s ease-in-out infinite'
      },
      keyframes: {
        scanLaser: {
          '0%, 100%': { top: '0%' },
          '50%': { top: '95%' }
        },
        glowPulse: {
          '0%': { boxShadow: '0 0 10px rgba(16, 185, 129, 0.3)' },
          '100%': { boxShadow: '0 0 25px rgba(16, 185, 129, 0.8), 0 0 40px rgba(6, 182, 212, 0.5)' }
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' }
        }
      }
    },
  },
  plugins: [],
}

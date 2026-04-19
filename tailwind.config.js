/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#020408',
          800: '#070b14',
          700: '#0a1020',
          600: '#0d162b',
          500: '#111d35',
          400: '#162040',
          300: '#1a2a50',
          200: '#1e3460',
        },
        cyber: {
          50:  '#f0fbff',
          100: '#e0f7ff',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        neon: {
          cyan:  '#22d3ee',
          blue:  '#38bdf8',
          teal:  '#2dd4bf',
          green: '#4ade80',
          amber: '#fbbf24',
        },
      },
      fontFamily: {
        sans:  ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'sans-serif'],
      },
      backgroundImage: {
        'hero-printer': "url('https://images.pexels.com/photos/3862132/pexels-photo-3862132.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080&fit=crop')",
        'tech-grid': "linear-gradient(rgba(56,189,248,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.04) 1px, transparent 1px)",
        'gradient-dark': "linear-gradient(135deg, #070b14 0%, #0a1020 50%, #0d162b 100%)",
        'gradient-cyber': "linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%)",
        'gradient-glow': "radial-gradient(ellipse at 50% 0%, rgba(14,165,233,0.15) 0%, transparent 60%)",
      },
      boxShadow: {
        'cyber': '0 0 20px rgba(56,189,248,0.35), 0 0 40px rgba(56,189,248,0.15)',
        'cyber-sm': '0 0 10px rgba(56,189,248,0.2)',
        'cyber-lg': '0 0 40px rgba(56,189,248,0.4), 0 0 80px rgba(56,189,248,0.15)',
        'dark-xl': '0 20px 60px rgba(0,0,0,0.7)',
        'inner-glow': 'inset 0 0 30px rgba(56,189,248,0.05)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'fade-in-up': 'fadeInUp 0.7s ease-out forwards',
        'float': 'float 4s ease-in-out infinite',
        'glow': 'pulseGlow 2.5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

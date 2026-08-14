import animate from 'tailwindcss-animate';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        heading: ['Inter', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        display: ['Inter', 'sans-serif'],
      },
      colors: {
        dashboard: {
          bg: '#080B12',
          panel: '#101522',
          'panel-hover': '#161C2C',
          border: '#1E253B',
          neon: {
            blue: '#3b82f6',
            purple: '#a855f7',
            cyan: '#06b6d4',
            green: '#10b981',
            orange: '#f59e0b',
            red: '#ef4444'
          }
        }
      },
      boxShadow: {
        soft: '0 24px 80px rgba(0, 0, 0, 0.35)',
        'glow-soft': '0 0 24px rgba(99, 102, 241, 0.22)',
        'glow-medium': '0 0 36px rgba(34, 211, 238, 0.25)',
        'neon-purple': '0 0 30px rgba(168, 85, 247, 0.4)',
        'neon-blue': '0 0 30px rgba(59, 130, 246, 0.4)',
        'neon-cyan': '0 0 30px rgba(6, 182, 212, 0.4)',
      },
      borderRadius: {
        xl2: '1.25rem',
        xl3: '1.5rem',
        '4xl': '2rem',
      },
      backgroundImage: {
        'neon-gradient': 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 45%, #06b6d4 100%)',
      },
    },
  },
  plugins: [animate],
};

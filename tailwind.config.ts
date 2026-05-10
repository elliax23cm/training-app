import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Miami neon palette
        neon: {
          pink:    '#FF2D78',
          cyan:    '#00F5FF',
          purple:  '#BF5FFF',
          green:   '#00FF9F',
          orange:  '#FF6B00',
          yellow:  '#FFE600',
        },
        surface: {
          DEFAULT: '#0d0d0d',
          1:       '#141414',
          2:       '#1a1a1a',
          3:       '#222222',
          4:       '#2a2a2a',
        },
        border: {
          DEFAULT: 'rgba(255,255,255,0.08)',
          glow:    'rgba(0,245,255,0.3)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Rajdhani', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'neon-pink':   '0 0 12px rgba(255,45,120,0.7), 0 0 30px rgba(255,45,120,0.3)',
        'neon-cyan':   '0 0 12px rgba(0,245,255,0.7), 0 0 30px rgba(0,245,255,0.3)',
        'neon-purple': '0 0 12px rgba(191,95,255,0.7), 0 0 30px rgba(191,95,255,0.3)',
        'neon-green':  '0 0 12px rgba(0,255,159,0.7), 0 0 30px rgba(0,255,159,0.3)',
        'inner-glow':  'inset 0 1px 0 rgba(255,255,255,0.06)',
        'card':        '0 4px 24px rgba(0,0,0,0.6)',
      },
      backgroundImage: {
        'gradient-miami':  'linear-gradient(135deg, #FF2D78 0%, #BF5FFF 50%, #00F5FF 100%)',
        'gradient-dark':   'linear-gradient(180deg, #141414 0%, #0d0d0d 100%)',
        'gradient-card':   'linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)',
        'gradient-nav':    'linear-gradient(180deg, transparent 0%, rgba(13,13,13,0.98) 20%)',
        'shimmer':         'linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      animation: {
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
        'slide-up':   'slideUp 0.3s cubic-bezier(0.16,1,0.3,1)',
        'fade-in':    'fadeIn 0.2s ease-out',
        'shimmer':    'shimmer 2s infinite',
      },
      keyframes: {
        glowPulse: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.6' },
        },
        slideUp: {
          from: { transform: 'translateY(16px)', opacity: '0' },
          to:   { transform: 'translateY(0)',    opacity: '1' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0'  },
        },
      },
      spacing: {
        'safe-bottom': 'env(safe-area-inset-bottom)',
        'nav':         '4.5rem',
      },
    },
  },
  plugins: [],
} satisfies Config

import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        midnight: {
          950: '#05020a',
          900: '#0a0414',
          850: '#0f071e',
          800: '#160a2b',
        },
        biotech: {
          lilac: '#c4b5fd',
          lavender: '#ddd6fe',
          violet: '#8b5cf6',
          purple: '#7c3aed',
          deep: '#4c1d95',
          neon: '#a855f7',
          glow: '#d946ef',
        },
      },
      animation: {
        'float-slow': 'float 7s ease-in-out infinite',
        'float-medium': 'float 5s ease-in-out infinite',
        'pulse-glow': 'pulseGlow 3.5s ease-in-out infinite',
        'nebula-drift': 'nebulaDrift 18s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.45', transform: 'scale(1)' },
          '50%': { opacity: '0.85', transform: 'scale(1.08)' },
        },
        nebulaDrift: {
          '0%': { transform: 'translate(0, 0) scale(1)' },
          '50%': { transform: 'translate(30px, -20px) scale(1.12)' },
          '100%': { transform: 'translate(-25px, 25px) scale(0.96)' },
        },
      },
      boxShadow: {
        'purple-glow': '0 0 35px rgba(168, 85, 247, 0.45)',
        'lilac-glow': '0 20px 50px -10px rgba(196, 181, 253, 0.3), 0 0 30px rgba(139, 92, 246, 0.25)',
        'biotech-card': '0 25px 60px -15px rgba(0, 0, 0, 0.8), 0 0 30px rgba(124, 58, 237, 0.2)',
      },
    },
  },
  plugins: [],
};

export default config;

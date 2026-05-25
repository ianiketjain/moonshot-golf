import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './hooks/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        text: 'var(--text)',
        border: 'var(--border)',
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        dash: {
          to: { strokeDashoffset: '-20' },
        },
        meshShift: {
          '0%, 100%': { filter: 'hue-rotate(0deg)' },
          '50%': { filter: 'hue-rotate(30deg)' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.8)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        confettiBurst: {
          '0%': { transform: 'translate(0,0) scale(1)', opacity: '1' },
          '100%': {
            transform: 'translate(var(--cx), var(--cy)) scale(0.4)',
            opacity: '0',
          },
        },
      },
      animation: {
        dash: 'dash 0.8s linear infinite',
        mesh: 'meshShift 9s ease-in-out infinite',
        fadeUp: 'fadeUp 0.7s ease-out forwards',
        scaleIn: 'scaleIn 0.4s ease-out forwards',
        confetti: 'confettiBurst 0.9s ease-out forwards',
      },
    },
  },
  plugins: [],
}

export default config

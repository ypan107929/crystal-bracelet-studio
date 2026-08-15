export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: '#FAF7F2',
        card: '#FFFCF9',
        ink: '#2E2B28',
        'ink-hover': '#1A1816',
        'ink-light': '#5C5854',
        gold: '#B8975A',
        'gold-light': '#D4C09C',
        warm: '#8A847B',
        charcoal: '#2E2B28',
        ivory: '#FAF7F2',
        'ivory-warm': '#F5F0E8',
        'input-bg': '#FCFBF8',
      },
      fontFamily: {
        heading: ['Playfair Display', 'Georgia', 'serif'],
        body: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 24px rgba(0,0,0,0.03)',
        card: '0 1px 4px rgba(0,0,0,0.02), 0 4px 16px rgba(0,0,0,0.03)',
        lift: '0 2px 8px rgba(0,0,0,0.04), 0 8px 32px rgba(0,0,0,0.05)',
        bead: '0 2px 6px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04)',
        'bead-hover': '0 4px 14px rgba(0,0,0,0.12)',
      },
      borderRadius: {
        sm: '18px',
        md: '22px',
        lg: '28px',
      },
      animation: {
        'fade-up': 'fadeUp 0.25s ease-out both',
        'fade-in': 'fadeIn 0.25s ease-out both',
        'scale-in': 'scaleIn 0.25s ease-out both',
        'spin-slow': 'spinSlow 40s linear infinite',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        scaleIn: { '0%': { opacity: '0', transform: 'scale(0.97)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
        spinSlow: { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } },
      },
    },
  },
  plugins: [],
}

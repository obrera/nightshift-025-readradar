/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#09111f',
        panel: '#101a2f',
        line: '#21314f',
        glow: '#8fd3ff',
        mint: '#8bf0c8',
        coral: '#ff8f70',
        gold: '#f7cb5f',
      },
      boxShadow: {
        panel: '0 24px 60px rgba(4, 10, 24, 0.45)',
      },
      backgroundImage: {
        'radar-grid':
          'radial-gradient(circle at center, rgba(143, 211, 255, 0.18) 0, rgba(143, 211, 255, 0) 58%), linear-gradient(rgba(143, 211, 255, 0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(143, 211, 255, 0.07) 1px, transparent 1px)',
      },
      fontFamily: {
        sans: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', '"Space Grotesk"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

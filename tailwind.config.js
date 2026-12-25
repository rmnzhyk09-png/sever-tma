/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: '#0A0A0A',
          soft: '#2A2A2A',
          muted: '#707070',
        },
        paper: {
          DEFAULT: '#F4F4F4',
          warm: '#EBEBEB',
          card: '#FFFFFF',
        },
        clay: {
          DEFAULT: '#FFD600',
          dark: '#F0C400',
          light: '#FFF7CC',
          text: '#7A5F00',
        },
        line: '#E6E6E2',
        danger: '#C93A3A',
        ok: '#1B8A5A',
      },
      fontFamily: {
        sans: ['Manrope', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'Times New Roman', 'serif'],
        grot: ['"Space Grotesk"', 'Manrope', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 30px -18px rgba(10, 10, 10, 0.35)',
        lift: '0 22px 44px -20px rgba(10, 10, 10, 0.45)',
      },
    },
  },
  plugins: [],
};

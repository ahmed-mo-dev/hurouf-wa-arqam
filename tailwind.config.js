/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FBF4E6',
        card: '#FFFBF2',
        navy: '#1F2A44',
        muted: '#6B7389',
        mint: '#9ED8C2',
        primary: '#4FA88A',
        tint: '#BFE6D5',
        orange: '#E39B5C',
        orangeShadow: '#C47F42',
        sand: '#EFE4CE',
      },
      fontFamily: {
        naskh: ['"Noto Naskh Arabic"', 'serif'],
        ui: ['Tajawal', 'sans-serif'],
      },
      borderRadius: {
        card: '24px',
      },
      boxShadow: {
        soft: '0 10px 24px rgba(31, 42, 68, 0.10)',
      },
    },
  },
  plugins: [],
};

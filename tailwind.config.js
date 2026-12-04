/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        beige: '#F5F5DC',
        powder: '#B0E0E6',
        accent: '#D75859',
        'accent-dark': '#C24B4C',
        charcoal: '#2B2B2B',
      },
    },
  },
  plugins: [],
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  important: true,
  theme: {
    extend: {
      colors: {
        primary: '#7c3aed',
        'primary-dark': '#5b21b6',
        surface: '#1a1a2e',
        'surface-2': '#16213e',
        'surface-3': '#0f3460',
      },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};

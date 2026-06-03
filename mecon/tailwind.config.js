/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: '#0b95e8',
        'primary-dark': '#075c97',
        'primary-mid': '#1fa7f0',
        'primary-light': '#bfe4fb',
        'primary-tint': '#e7f4fd',
        bg: '#f2f6fa',
        surface: '#ffffff',
        surface2: '#eef3f8',
        ink: '#0e1726',
        'ink-soft': '#5a6b7b',
        'ink-faint': '#93a1ae',
        line: '#e2e9f0',
        'line-soft': '#edf1f6',
        accent: '#14181f',
        amber: '#e0a32a',
        'amber-bg': '#fbeecb',
      },
    },
  },
};

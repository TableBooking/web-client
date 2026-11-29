/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-body)'],
        ui: ['var(--font-ui)'],
        display: ['var(--font-display)'],
        action: ['var(--font-action)'],
      },
      colors: {
        brand: Object.fromEntries([50,100,200,300,400,500,600,700,800,900,950].map(level => [level, `rgb(var(--brand-${level}) / <alpha-value>)`])),
        ink: Object.fromEntries([50,100,200,300,400,500,600,700,800,900,950].map(level => [level, `rgb(var(--ink-${level}) / <alpha-value>)`])),
        primary: Object.fromEntries([50,100,200,300,400,500,600,700,800,900,950].map(level => [level, `rgb(var(--brand-${level}) / <alpha-value>)`])),
      },
    },
  },
  plugins: [],
};


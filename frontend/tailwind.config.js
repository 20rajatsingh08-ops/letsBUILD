/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#FF6B00',
          orangeDark: '#EA580C',
          navy: '#1E3A5F',
          terracotta: '#D96B27',
          warmTint: '#FFF8F3',
          warmBorder: '#F5D6C0',
          charcoal: '#18181B',
          slateMuted: '#6B7280',
        },
      },
    },
  },
  plugins: [],
}

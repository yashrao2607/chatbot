/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          bg: "#f4f6fa",
          card: "#ffffff",
          cardHover: "#f8fafc",
          border: "#e2e8f0",
          textPrimary: "#0f172a",
          textSecondary: "#475569",
          accent: "#0f3cc9", // Jio Royal Blue
          accentHover: "#0c2bb0",
          accentLight: "rgba(15, 60, 201, 0.08)",
          amber: "#d97706",
          red: "#e21223", // Jio Red
          blue: "#2563eb",
          gold: "#ca8a04",
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'typing': 'typing 1s infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        typing: {
          '0%, 100%': { opacity: '0.2' },
          '50%': { opacity: '1' },
        }
      },
    },
  },
  plugins: [],
}

/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          50: "#E8F3FF",
          100: "#B9D8FF",
          200: "#8ABFFF",
          300: "#5BA6FF",
          400: "#2D8BFF",
          500: "#165DFF",
          600: "#0E42CC",
          700: "#0A2E99",
          800: "#061F66",
          900: "#031033",
        },
        success: {
          50: "#E8FFEA",
          100: "#B3FFB8",
          500: "#00B42A",
          600: "#009A24",
          700: "#007D1D",
        },
        warning: {
          50: "#FFF4E8",
          100: "#FFD9B3",
          500: "#FF7D00",
          600: "#CC6400",
          700: "#994B00",
        },
        danger: {
          50: "#FFEBEB",
          100: "#FFBFBF",
          500: "#F53F3F",
          600: "#D92929",
          700: "#B31D1D",
        },
        dark: {
          50: "#F2F3F5",
          100: "#E5E6EB",
          200: "#C9CDD4",
          300: "#86909C",
          400: "#4E5969",
          500: "#272E3B",
          600: "#1D2129",
          700: "#17171A",
          800: "#0F0F12",
          900: "#0A0A0C",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Noto Sans",
          "Helvetica",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        "glow-primary": "0 0 20px rgba(22, 93, 255, 0.3)",
        "glow-success": "0 0 20px rgba(0, 180, 42, 0.3)",
        "glow-warning": "0 0 20px rgba(255, 125, 0, 0.3)",
        "glow-danger": "0 0 20px rgba(245, 63, 63, 0.3)",
        "card-dark": "0 4px 20px rgba(0, 0, 0, 0.4)",
      },
      backgroundImage: {
        "gradient-dark":
          "radial-gradient(ellipse at top, #1a2332 0%, #0f1115 50%, #0a0a0c 100%)",
        "gradient-primary":
          "linear-gradient(135deg, #165DFF 0%, #0E42CC 100%)",
        "gradient-card":
          "linear-gradient(145deg, rgba(39, 46, 59, 0.8) 0%, rgba(23, 23, 26, 0.9) 100%)",
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        "slide-in-right": "slideInRight 0.3s ease-out",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "bounce-subtle": "bounceSubtle 2s infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideInRight: {
          "0%": { opacity: "0", transform: "translateX(20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        bounceSubtle: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-5px)" },
        },
      },
    },
  },
  plugins: [],
};

import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1.25rem", lg: "2rem" },
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        brand: {
          black: "#0A0A0A",
          surface: "#141414",
          elevated: "#1C1C1C",
          border: "#262626",
          muted: "#D4D4D8",
          // Naranja de marca: el de los empaques oficiales (intenso y cálido)
          orange: "#FF5500",
          "orange-dark": "#E64A00", // hover / presionado
          "orange-light": "#FF7A33", // inicio del gradiente
          red: "#DC2626",
          // Guiños de bandera (uso sutil)
          "co-yellow": "#FCD116",
          "co-blue": "#003893",
          "us-blue": "#1E3A8A",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Impact", "sans-serif"],
        // Trazo de pincel "Fast Food": SOLO para acentos (ver .title-accent en globals.css)
        brush: ["var(--font-brush)", "cursive"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      // Brillo naranja de marca (botones, logo) en un solo lugar
      boxShadow: {
        glow: "0 8px 30px -8px rgba(255, 85, 0, 0.55)",
      },
      dropShadow: {
        glow: "0 2px 8px rgba(255, 85, 0, 0.35)",
        "glow-lg": "0 10px 40px rgba(255, 85, 0, 0.25)",
      },
      backgroundImage: {
        "grain":
          "radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px)",
        "fire":
          "linear-gradient(135deg, #FF7A33 0%, #FF5500 55%, #E64A00 100%)",
      },
      keyframes: {
        "pulse-dot": {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: ".5", transform: "scale(1.35)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "cart-bump": {
          "0%": { transform: "scale(1)" },
          "40%": { transform: "scale(1.45)" },
          "100%": { transform: "scale(1)" },
        },
        // Micro-animaciones de marca (se desactivan con prefers-reduced-motion)
        wiggle: {
          "0%, 100%": { transform: "rotate(0deg)" },
          "25%": { transform: "rotate(-8deg)" },
          "75%": { transform: "rotate(8deg)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        sway: {
          "0%, 100%": { transform: "rotate(-5deg)" },
          "50%": { transform: "rotate(5deg)" },
        },
        "stamp-in": {
          "0%": { transform: "scale(1.6) rotate(-12deg)", opacity: "0" },
          "60%": { transform: "scale(0.92) rotate(3deg)", opacity: "1" },
          "100%": { transform: "scale(1) rotate(0deg)", opacity: "1" },
        },
        "peek": {
          "0%, 70%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "80%": { transform: "translateY(-6px) rotate(-6deg)" },
          "90%": { transform: "translateY(-2px) rotate(4deg)" },
        },
      },
      animation: {
        "pulse-dot": "pulse-dot 1.6s ease-in-out infinite",
        marquee: "marquee 28s linear infinite",
        "cart-bump": "cart-bump 0.4s ease-out",
        wiggle: "wiggle 0.6s ease-in-out",
        float: "float 5s ease-in-out infinite",
        sway: "sway 6s ease-in-out infinite",
        "stamp-in": "stamp-in 0.5s cubic-bezier(.2,.8,.3,1.2) both",
        peek: "peek 7s ease-in-out infinite",
        "spin-slow": "spin 90s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;

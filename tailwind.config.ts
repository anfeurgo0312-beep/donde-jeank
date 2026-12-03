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
          orange: "#F97316",
          "orange-dark": "#EA580C",
          red: "#DC2626",
          // Guiños de bandera (uso sutil)
          "co-yellow": "#FCD116",
          "co-blue": "#003893",
          "us-blue": "#1E3A8A",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Impact", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "grain":
          "radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px)",
        "fire":
          "linear-gradient(135deg, #F97316 0%, #EA580C 45%, #DC2626 100%)",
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
      },
      animation: {
        "pulse-dot": "pulse-dot 1.6s ease-in-out infinite",
        marquee: "marquee 28s linear infinite",
        "cart-bump": "cart-bump 0.4s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;

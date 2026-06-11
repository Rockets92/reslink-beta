import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Outfit", "system-ui", "sans-serif"],
        body: ["Manrope", "system-ui", "sans-serif"]
      },
      colors: {
        surface: {
          950: "#05070f",
          900: "#0a0f1e",
          800: "#101a32",
          700: "#1a2745"
        },
        accent: {
          500: "#2dd4bf",
          400: "#38bdf8",
          300: "#67e8f9"
        },
        glow: {
          amber: "#f59e0b",
          cyan: "#22d3ee"
        }
      },
      boxShadow: {
        panel: "0 18px 46px rgba(6, 17, 36, 0.42)",
        tile: "0 10px 28px rgba(12, 20, 37, 0.44)"
      },
      borderRadius: {
        premium: "1.4rem"
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        }
      },
      animation: {
        "fade-up": "fade-up 320ms ease-out"
      }
    }
  },
  plugins: []
};

export default config;

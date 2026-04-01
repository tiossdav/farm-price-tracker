import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary blue palette (replaces green)
        ocean:   "#0A1F3C",   // deep navy (was forest)
        navy:    "#1A3A6C",   // medium navy (was grove)
        sky:     "#2563EB",   // vibrant blue (was leaf)
        azure:   "#60A5FA",   // light blue (was lime)
        mist:    "#EFF6FF",   // very light blue tint (was mist)
        // Accent / warm tones kept
        ember:   "#E8651A",
        harvest: "#F28C4A",
        sunglow: "#FDE8D8",
        soil:    "#6B4E2A",
        cream:   "#F8FAFF",
      },
      fontFamily: {
        display: ["var(--font-playfair)", "Georgia", "serif"],
        body:    ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        mono:    ["var(--font-dm-mono)", "monospace"],
      },
      keyframes: {
        fadeUp: {
          "0%":   { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideIn: {
          "0%":   { opacity: "0", transform: "translateX(-12px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        ping2: {
          "0%,100%": { transform: "scale(1)", opacity: "1" },
          "50%":     { transform: "scale(1.4)", opacity: "0.5" },
        },
      },
      animation: {
        "fade-up":   "fadeUp 0.5s ease forwards",
        "slide-in":  "slideIn 0.4s ease forwards",
        "shimmer":   "shimmer 1.8s linear infinite",
        "ping2":     "ping2 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;

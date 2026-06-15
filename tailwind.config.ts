import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        soil: "#4b3b2b",
        moss: "#3f7d3a",
        leaf: "#78a55a",
        petal: "#e9a7bc",
        mist: "#edf6f0",
        ink: "#1f2924",
        muted: "#6b756d",
        cream: "#fafbf4",
        softgreen: "#eaf4e7",
        amberleaf: "#d79d4b"
      },
      fontFamily: {
        sans: ["var(--font-quicksand)", "ui-sans-serif", "system-ui", "sans-serif"],
        heading: ["var(--font-quicksand)", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        soft: "0 18px 60px rgba(31, 41, 36, 0.12)",
        glow: "0 24px 80px rgba(63, 125, 58, 0.16)"
      }
    }
  },
  plugins: []
};

export default config;

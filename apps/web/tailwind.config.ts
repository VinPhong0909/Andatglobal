import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        leaf: "#16A34A",
        leafDark: "#0F7A35",
        citrus: "#F97316",
        field: "#F6F8F5",
        ink: "#172026",
      },
      boxShadow: {
        soft: "0 12px 40px rgba(23, 32, 38, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;

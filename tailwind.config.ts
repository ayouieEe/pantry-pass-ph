import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#18212f",
        leaf: "#2d7d46",
        mango: "#f2a340",
        lagoon: "#217c8d",
        paper: "#f8f5ed"
      }
    }
  },
  plugins: []
};

export default config;

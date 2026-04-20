import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111111",
        ember: "#ff5d3d",
        sand: "#f7f0e7",
        slate: "#2e3440",
        mist: "#ebf0f5"
      },
      fontFamily: {
        heading: ["'Sora'", "sans-serif"],
        body: ["'IBM Plex Sans'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"]
      },
      boxShadow: {
        panel: "0 12px 24px rgba(20, 25, 35, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;

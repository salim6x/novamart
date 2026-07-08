/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#101828",
          50: "#F5F6F8",
          100: "#E2E5EA",
          200: "#C7CCD6",
          400: "#5C677A",
          600: "#33394A",
          800: "#1A2032",
          900: "#101828",
        },
        paper: "#FBFAF7",
        marigold: {
          DEFAULT: "#F2A93B",
          50: "#FEF6E7",
          100: "#FCEAC4",
          400: "#F2A93B",
          600: "#D98E1F",
        },
        berry: {
          DEFAULT: "#B23A48",
          50: "#FBEAEC",
          400: "#B23A48",
          600: "#8E2C38",
        },
        sage: {
          DEFAULT: "#4C7A6B",
          50: "#EAF2EF",
          400: "#4C7A6B",
          600: "#385E52",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      backgroundImage: {
        "ticket-notch":
          "radial-gradient(circle 6px at 0 50%, transparent 6px, currentColor 0)",
      },
    },
  },
  plugins: [],
};

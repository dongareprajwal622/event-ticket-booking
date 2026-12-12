/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      white: "#FFFFFF",
      black: "#000000",
      page: "#F5F5F5",
      surface: "#FFFFFF",
      strip: "#F0F0F0",
      ink: "#1F2937",
      muted: "#6B7280",
      border: "#E5E7EB",
      rose: {
        DEFAULT: "#F43F5E",
        hover: "#E11D48",
      },
      cat: {
        concert: "#4338CA",
        conference: "#0F766E",
        sports: "#1D4ED8",
        theatre: "#9F1239",
      },
    },
    extend: {
      fontFamily: {
        sans: ['"Inter"', "ui-sans-serif", "system-ui", "sans-serif"],
      },
      maxWidth: {
        site: "1550px",
      },
    },
  },
  plugins: [],
};

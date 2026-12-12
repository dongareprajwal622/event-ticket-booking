/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      ink: "#0E0E0E",
      bone: "#F2EFE9",
      signal: "#FF5A1F",
      muted: "#8C8A85",
    },
    borderRadius: {
      none: "0px",
      sm: "2px",
      DEFAULT: "4px",
      md: "6px",
      lg: "8px",
      full: "9999px",
    },
    boxShadow: {
      none: "none",
    },
    extend: {
      fontFamily: {
        display: ["Anton", "Impact", "sans-serif"],
        sans: ['"DM Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      fontSize: {
        "poster-clamp": [
          "clamp(3.25rem, 11vw, 11.5rem)",
          { lineHeight: "0.88", letterSpacing: "-0.02em" },
        ],
      },
    },
  },
  plugins: [],
};

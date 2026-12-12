/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    colors: {
      transparent: "transparent",
      current: "currentColor",
      paper: "#F4EFE6",
      surface: "#FCFBF8",
      ink: "#141414",
      "ink-surface": "#1E1E22",
      vermilion: "#FF4D2E",
      muted: "#757067",
    },
    borderRadius: {
      none: "0px",
      sm: "4px",
      DEFAULT: "8px",
      md: "10px",
      lg: "12px",
      xl: "16px",
      full: "9999px",
    },
    boxShadow: {
      none: "none",
      sm: "0 1px 2px rgba(20, 20, 20, 0.06)",
      editorial: "0 8px 24px -6px rgba(20, 20, 20, 0.10), 0 2px 6px -2px rgba(20, 20, 20, 0.05)",
      lift: "0 18px 36px -12px rgba(20, 20, 20, 0.20)",
    },
    extend: {
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        sans: ['"DM Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
    },
  },
  plugins: [],
};

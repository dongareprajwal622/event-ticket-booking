/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0B1020",
          900: "#111830",
          800: "#192242",
          700: "#243058",
        },
        canvas: {
          light: "#F6F7FB",
          card: "#FFFFFF",
          border: "#E2E6F2",
        },
        accent: {
          indigo: "#6366F1",
          violet: "#8B5CF6",
          pink: "#EC4899",
        },
        brand: {
          50: "#EEF2FF",
          100: "#E0E7FF",
          400: "#818CF8",
          500: "#6366F1",
          600: "#4F46E5",
          700: "#4338CA",
          900: "#312E81",
        },
        txt: {
          light: "#0F172A",
          mutedLight: "#475569",
          dark: "#F8FAFC",
          mutedDark: "#94A3B8",
        },
        tone: {
          emerald: "#10B981",
          amber: "#F59E0B",
          rose: "#F43F5E",
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #EC4899 100%)",
        "brand-gradient-hover": "linear-gradient(135deg, #4F46E5 0%, #7C3AED 50%, #DB2777 100%)",
        "hero-mesh-dark":
          "radial-gradient(at 15% 20%, rgba(99, 102, 241, 0.35) 0px, transparent 50%), radial-gradient(at 85% 10%, rgba(236, 72, 153, 0.28) 0px, transparent 48%), radial-gradient(at 55% 90%, rgba(139, 92, 246, 0.28) 0px, transparent 50%), linear-gradient(180deg, #111830 0%, #0B1020 100%)",
        "hero-mesh-light":
          "radial-gradient(at 15% 20%, rgba(99, 102, 241, 0.16) 0px, transparent 50%), radial-gradient(at 85% 10%, rgba(236, 72, 153, 0.14) 0px, transparent 48%), radial-gradient(at 55% 90%, rgba(139, 92, 246, 0.14) 0px, transparent 50%), linear-gradient(180deg, #EEF2FF 0%, #F6F7FB 100%)",
        "cat-concert": "linear-gradient(135deg, #6366F1 0%, #EC4899 100%)",
        "cat-conference": "linear-gradient(135deg, #4F46E5 0%, #0EA5E9 100%)",
        "cat-sports": "linear-gradient(135deg, #10B981 0%, #6366F1 100%)",
        "cat-theatre": "linear-gradient(135deg, #8B5CF6 0%, #F59E0B 100%)",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        pill: "9999px",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(11, 16, 32, 0.10)",
        "glass-dark": "0 12px 36px rgba(0, 0, 0, 0.45)",
        glow: "0 8px 24px -4px rgba(139, 92, 246, 0.45)",
        "glow-lg": "0 14px 34px -6px rgba(236, 72, 153, 0.40)",
        "card-hover": "0 18px 38px -10px rgba(99, 102, 241, 0.25)",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in-right": {
          "0%": { opacity: "0", transform: "translateX(16px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.4s ease-out both",
        "slide-in-right": "slide-in-right 0.25s ease-out both",
      },
    },
  },
  plugins: [],
};

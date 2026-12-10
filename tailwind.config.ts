import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    screens: {
      xs: "480px",
      sm: "768px",
      md: "1024px",
      lg: "1280px",
    },
    extend: {
      colors: {
        orange: {
          brand: "#1A47AE",
          dark: "#163A86",
          soft: "#DCE3F5",
        },
        espresso: {
          DEFAULT: "#12244A",
          deep: "#0B1733",
        },
        cream: {
          DEFAULT: "#F1EFDF",
          elevated: "#F8F7EE",
        },
        latte: {
          DEFAULT: "#E7E4D0",
          dark: "#D4D3C6",
        },
        whatsapp: {
          green: "#25D366",
          header: "#0F6E61",
          bg: "#ECE5DD",
          bubble: "#DCF8C6",
        },
        ink: {
          body: "#42506E",
          muted: "#6F7A9A",
          accessible: "#5969A4",
        },
        success: "#2EAD6B",
        gold: "#8EA6E8",
      },
      fontFamily: {
        heading: ["var(--font-poppins)", "system-ui", "sans-serif"],
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "20px",
        "card-lg": "24px",
        "card-sm": "16px",
        pill: "999px",
      },
      boxShadow: {
        warm: "0 10px 30px rgba(18, 36, 74, 0.10)",
        "warm-hover": "0 18px 40px rgba(18, 36, 74, 0.16)",
        "orange-glow": "0 10px 28px rgba(26, 71, 174, 0.28)",
        phone: "0 24px 60px rgba(18, 36, 74, 0.22)",
      },
      transitionTimingFunction: {
        friendly: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;

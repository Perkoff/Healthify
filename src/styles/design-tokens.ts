/**
 * Design Tokens for BrewBack — Automatic WhatsApp Marketing for Cafes & Restaurants
 * Single source of truth for colors, typography, spacing, radii, shadows, and motion.
 *
 * Rules:
 * - Orange = automatic/system actions
 * - WhatsApp Green = WhatsApp UI, message icons, and double ticks only
 * - Espresso Brown = headings, dark sections, text, and grounding
 * - Never use pure black (#000000) or pure white (#FFFFFF) backgrounds
 * - Maintain WCAG AA contrast across all surface/text pairings
 */

export const designTokens = {
  colors: {
    brand: {
      orange: "#1A47AE",
      orangeHover: "#163A86",
      orangeSoft: "#DCE3F5",
      espresso: "#12244A",
      espressoDeep: "#0B1733",
      cream: "#F1EFDF",
      creamElevated: "#F8F7EE",
      latte: "#E7E4D0",
      latteDark: "#D4D3C6",
    },
    whatsapp: {
      green: "#25D366",
      headerGreen: "#0F6E61",
      chatBg: "#ECE5DD",
      sentBubble: "#DCF8C6",
      receivedBubble: "#F6F4E8",
      tickBlue: "#25D366",
    },
    text: {
      body: "#42506E",
      muted: "#6F7A9A",
      mutedAccessible: "#5969A4", // >= 4.5:1 on Cream and Latte for small copy
      onDark: "#F1EFDF",
      onDarkMuted: "#B3B6B5",
      onOrange: "#0B1733", // 5.9:1 WCAG AA contrast on #1A47AE
    },
    semantic: {
      success: "#2EAD6B",
      gold: "#8EA6E8",
      goldSoft: "#E3E9F7",
      danger: "#C94A38",
    },
  },
  typography: {
    fonts: {
      heading: "var(--font-poppins), system-ui, sans-serif",
      body: "var(--font-dm-sans), system-ui, sans-serif",
    },
    scale: {
      desktop: {
        h1: "3.75rem", // 60px (within 56-64px)
        h2: "2.5rem", // 40px
        h3: "1.5rem", // 24px
        body: "1.125rem", // 18px
      },
      mobile: {
        h1: "2.25rem", // 36px
        h2: "1.75rem", // 28px
        h3: "1.25rem", // 20px
        body: "1rem", // 16px
      },
    },
  },
  spacing: {
    sectionYDesktop: "6rem", // 96px
    sectionYMobile: "4rem", // 64px
    containerMax: "1200px",
    cardPad: "1.75rem", // 28px
    gapSm: "0.75rem",
    gapMd: "1.5rem",
    gapLg: "2.5rem",
  },
  radii: {
    card: "20px", // 16-24px range
    cardLg: "24px",
    cardSm: "16px",
    pill: "999px",
    phone: "36px",
  },
  shadows: {
    warm: "0 10px 30px rgba(18, 36, 74, 0.10)",
    warmHover: "0 18px 40px rgba(18, 36, 74, 0.16)",
    orangeGlow: "0 10px 28px rgba(26, 71, 174, 0.28)",
    phone: "0 24px 60px rgba(18, 36, 74, 0.22)",
  },
  breakpoints: {
    xs: "480px",
    sm: "768px",
    md: "1024px",
    lg: "1280px",
  },
  motion: {
    ease: [0.22, 1, 0.36, 1] as const,
    easeCss: "cubic-bezier(0.22, 1, 0.36, 1)",
    durationFast: 0.4,
    durationBase: 0.55,
    durationSlow: 0.7,
    stagger: 0.1, // 80-120ms
  },
} as const;

export type DesignTokens = typeof designTokens;

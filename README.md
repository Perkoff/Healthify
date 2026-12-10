# BrewBack — Automatic WhatsApp Marketing for Cafes & Restaurants

A modern, conversion-focused, single-page marketing website built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Lottie (`lottie-react`)**, **React Hook Form**, and **Lucide Icons**.

## Features Implemented

- **Design System & Tokens** ([src/styles/design-tokens.ts](src/styles/design-tokens.ts)): Warm cream (`#FFF7EC`), latte (`#F3E3CE`), espresso brown (`#3B2416`), automation orange (`#FF7A1A`), and WhatsApp green (`#25D366`) with WCAG AA contrast pairings and zero pure black/white backgrounds.
- **11-Section Conversion Flow**:
  1. Sticky blur Navbar with mobile slide-in drawer
  2. Hero with animated WhatsApp phone mockup (typing dots -> message -> green double ticks) & floating parallax reward chips
  3. The Simple Idea (before/after split + cafe QR scan photo)
  4. 7-Step Interactive First Visit Stepper with desktop sticky phone preview
  5. Interactive 3D Token Flip Demo with Lottie + confetti burst & count-up
  6. Animated Journey Timeline with self-drawing SVG line & WhatsApp bubbles
  7. Rewards Ladder staircase + Bring Your Friends unlock badge
  8. Bring Your Friends section with group coupon & 3 benefit cards
  9. Complete Pipeline Diagram with dashed looping repeat cycle
  10. Playable Owner Controls dashboard with live-updating WhatsApp preview
  11. What You Get 5-card grid + illustrative growth chart (`[ADD REAL DATA]`)
  12. Dark Espresso Final CTA lead form + Floating WhatsApp button + Mobile sticky CTA bar
- **SEO & Analytics**:
  - Page title, meta description, dynamic Open Graph image (`src/app/opengraph-image.tsx`), and `schema.org` `SoftwareApplication` JSON-LD
  - Custom event tracking (`demo-click`, `form-submit`, `WhatsApp-click`, `token-flip`) in [src/lib/analytics.ts](src/lib/analytics.ts)

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment template (optional):
   ```bash
   cp .env.example .env.local
   ```
3. Run development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   npm start
   ```

## Placeholder Content Marked `[PLACEHOLDER]` / `[ADD REAL DATA]`

Replace these items before going live:
- Cafe sample names (`Brew & Bite Cafe [PLACEHOLDER]`)
- Contact email, phone number, and social handles in [src/components/Footer.tsx](src/components/Footer.tsx)
- `WHATSAPP_NUMBER_PLACEHOLDER` in [src/components/DemoLeadForm.tsx](src/components/DemoLeadForm.tsx)
- Currency cap examples in [src/components/OwnerControlsSection.tsx](src/components/OwnerControlsSection.tsx)
- Illustrative metrics marked `[ADD REAL DATA]` in [src/components/WhatYouGetSection.tsx](src/components/WhatYouGetSection.tsx)
- Legal links (`Privacy Policy [PLACEHOLDER]`, `Terms of Service [PLACEHOLDER]`)
- Optional `CRM_WEBHOOK_URL` or `GOOGLE_SHEET_WEBHOOK_URL` in `.env.local` for lead capture

## Deploy on Vercel

Push this repository to GitHub/GitLab/Bitbucket and import it into Vercel. No extra build configuration is needed (`npm run build` / Next.js preset).

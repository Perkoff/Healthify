# Perkoff (BrewBack) — Multi-Restaurant Customer Loyalty, Coupon & WhatsApp Automation Platform

A full-stack, multi-tenant **Restaurant CRM + Loyalty Management + WhatsApp Marketing Automation SaaS** built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase Auth**, **PostgreSQL Schema**, **Framer Motion**, **Lottie**, and **QRCode**.

---

## What Has Been Built

### 1. Public Marketing Website (`/`)
- **Responsive Conversion Landing Page** ([LandingPageClient.tsx](src/components/LandingPageClient.tsx)) with warm cream/ivory & cobalt/espresso design tokens ([design-tokens.ts](src/styles/design-tokens.ts)).
- **Interactive Product Demos**:
  - Hero WhatsApp mockup with typing indicator & green double-tick sequence ([WhatsAppMockup.tsx](src/components/WhatsAppMockup.tsx))
  - 7-step First Visit interactive stepper ([FirstVisitStepper.tsx](src/components/FirstVisitStepper.tsx))
  - 3D Lucky Token Flip Demo with Lottie & confetti burst ([TokenDemoSection.tsx](src/components/TokenDemoSection.tsx))
  - Animated Journey Timeline, Rewards Ladder, Bring Your Friends, Pipeline Loop, and playable Owner Controls with live WhatsApp preview
  - Lead capture modal & form ([DemoLeadForm.tsx](src/components/DemoLeadForm.tsx)) + `POST /api/demo-lead`
  - SEO metadata, Open Graph image (`src/app/opengraph-image.tsx`), `SoftwareApplication` JSON-LD, and analytics event tracking ([analytics.ts](src/lib/analytics.ts))

### 2. Authentication, Registration & Role-Based Login Portals
- **Unified Auth Form** ([AuthForm.tsx](src/components/AuthForm.tsx)) powered by **Supabase Auth** (`@supabase/ssr` + Google OAuth + Email/Password + password reset):
  - **Registration** (`/register` and `/signup`): Supports **Restaurant Owner** (provisions an isolated tenant workspace on verified session) and **Staff / Cashier**. Self-registration as Super Admin is blocked.
  - **Role-Specific Login Portals**:
    - `/login` — General Login
    - `/admin/login` — Super Admin Portal Login (restricted strictly to `perkoffres1612@gmail.com`)
    - `/restaurant/login` — Restaurant Owner Portal Login
    - `/staff/login` — Staff & Cashier Portal Login
  - `/auth/callback` — Secure PKCE OAuth / email-confirmation exchange with open-redirect protection and Super Admin email verification.

### 3. Multi-Tenant Architecture & Database Schema
- **PostgreSQL / Supabase Schema** ([supabase/schema.sql](supabase/schema.sql)): 20 tenant-isolated tables (`tenants`, `branches`, `users`, `roles_permissions`, `customers`, `tenant_customers`, `customer_consents`, `qr_codes`, `registrations`, `coupons`, `customer_coupons`, `orders`, `redemptions`, `loyalty_rules`, `campaigns`, `automation_workflows`, `scheduled_jobs`, `message_logs`, `subscriptions`, `audit_logs`) with Row Level Security (RLS) and `tenant_id` indexes.
- **Clean Runtime Store** ([perkoff-store.ts](src/lib/perkoff-store.ts) & [perkoff-types.ts](src/lib/perkoff-types.ts)): Starts completely empty with zero hardcoded fake records.

### 4. Super Admin Portal (`/admin`)
- Protected by [super-admin-auth.ts](src/lib/super-admin-auth.ts) and [api/admin/auth](src/app/api/admin/auth/route.ts) — accessible only to the single authorized Super Admin (`perkoffres1612@gmail.com`).
- Features ([SuperAdminClient.tsx](src/components/SuperAdminClient.tsx)):
  - Platform KPIs (Active/Inactive Restaurants, Platform Customers, Coupons Redeemed, WhatsApp Delivered/Failed, Subscription MRR)
  - Onboard new restaurant accounts with subscription plans (`Starter`, `Growth`, `Business`, `Enterprise`) & monthly customer limits
  - Suspend / Reactivate / Delete restaurant tenants (with confirmation safeguard)
  - View global Meta WhatsApp templates & platform audit logs

### 5. Customer QR Registration Flow (`/join/[slug]`)
- Mobile-first, restaurant-branded guest registration page ([CustomerJoinClient.tsx](src/components/CustomerJoinClient.tsx)):
  - Captures Full Name, Mobile Number (normalized international format), Date of Birth, optional Email, and optional OTP verification
  - Enforces **India DPDP Act 2023** privacy notice acceptance and separate WhatsApp promotional opt-in consent with timestamps
  - Prevents duplicate customer registration within the same `tenant_id`
  - Immediately issues an unpredictable, unique welcome coupon (`WELCOME-XXXXX`) and schedules the 5-hour automated WhatsApp follow-up job

### 6. Restaurant Admin Dashboard (`/restaurant` & `/restaurant/[slug]`)
- Strictly tenant-isolated ([restaurant/[slug]/page.tsx](src/app/restaurant/[slug]/page.tsx) & [RestaurantDashboardClient.tsx](src/components/RestaurantDashboardClient.tsx)) with 6 management tabs:
  1. **Overview**: 10 live KPIs, customer retention funnel chart, and recent verified orders.
  2. **Customer CRM**: Search & segment filters (`new`, `first_time`, `returning`, `loyal`, `vip`, `inactive`), WhatsApp opt-out toggle, and DPDP data erasure (`DELETE /api/customers/[id]`).
  3. **Coupons & Loyalty Engine**: Create/pause coupon rules (percentage, flat, free item, BOGO, birthday, loyalty) and configure visit-milestone loyalty rules.
  4. **WhatsApp Automation & Campaigns**: Connect restaurant's WhatsApp Business number, toggle automated workflows, run queued scheduled jobs (`Run Queued Jobs`), broadcast targeted campaigns to opted-in segments, and inspect delivery logs.
  5. **QR Codes & Branches**: Multi-branch setup and scannable QR code generator ([QrCodeRenderer.tsx](src/components/QrCodeRenderer.tsx)) with **PNG** and **Print / PDF** export.
  6. **Cashier POS**: Embedded order & coupon redemption terminal.

### 7. Staff / Cashier Atomic Redemption Portal (`/staff`)
- Protected portal ([staff/page.tsx](src/app/staff/page.tsx) & [CashierRedemptionWidget.tsx](src/components/CashierRedemptionWidget.tsx)):
  - Search guest by mobile number or enter coupon code
  - Server-side validation (`POST /api/coupons/validate`) checking tenant ownership, expiry, branch rules, and minimum order amount
  - **Atomic Redemption** (`POST /api/coupons/redeem`) with concurrent-request mutex locking, verified order recording, automatic visit/spend/segment updates, cancellation of obsolete pending 5-hour follow-up jobs, and automatic triggering of loyalty milestone rewards.

### 8. API Endpoints & Webhooks
- `GET / POST /api/admin/auth`, `DELETE /api/admin/auth` — Single Super Admin login/session/logout with IP brute-force rate limiting (5 attempts / 15 min)
- `GET / POST /api/restaurants` — Super Admin summary & authenticated tenant creation
- `GET / PATCH / DELETE /api/restaurants/[slug]` — Public safe QR info (`GET`), tenant/admin updates (`PATCH`), Super Admin delete (`DELETE`)
- `GET /api/restaurants/[slug]/dashboard` — Tenant-isolated analytics & CRM payload
- `POST /api/customers/register` — Public QR guest registration + coupon issuance
- `PATCH / DELETE /api/customers/[id]` — DPDP consent withdrawal & customer data erasure
- `POST / PATCH /api/coupons`, `POST /api/coupons/validate`, `POST /api/coupons/redeem` — Coupon rules & atomic redemption
- `POST /api/qr-codes`, `POST /api/branches`, `POST / PATCH /api/loyalty-rules`, `POST / PATCH /api/campaigns`, `POST / PATCH /api/automations`
- `GET / POST /api/webhooks/whatsapp` — Meta WhatsApp Cloud API verification & HMAC-SHA256 webhook signature verification

---

## Security & Password Storage Architecture

1. **Restaurant Owners & Staff Passwords (Supabase Auth)**
   - Handled by **Supabase Auth** (`@supabase/supabase-js` & `@supabase/ssr`).
   - Passwords are **never stored in the app's repository or local JSON/Postgres tables**. Supabase hashes passwords using **bcrypt** with per-user salts inside `auth.users` and manages `HttpOnly` session cookies refreshed via [src/middleware.ts](src/middleware.ts).
2. **Single Super Admin Password (`perkoffres1612@gmail.com`)**
   - Stored in `.env.local` (gitignored) as a **salted `scrypt` hash** (`SUPER_ADMIN_PASSWORD_HASH=<16-byte-random-hex-salt>:<64-byte-scrypt-hex-digest>`). Plaintext passwords are never committed or stored in source code.
   - Verified in constant time using `crypto.scryptSync` + `crypto.timingSafeEqual` in [src/lib/super-admin-auth.ts](src/lib/super-admin-auth.ts).
   - Protected by IP brute-force rate limiting (max 5 failed attempts per 15 minutes → `429`), issuing an **HMAC-SHA256 signed `HttpOnly` cookie** (`perkoff_super_admin`) signed with `NEXTAUTH_SECRET`.
3. **Authorization, Tenant Isolation & Headers**
   - All private pages and API routes enforce server-side authentication and tenant ownership checks via [src/lib/auth-guard.ts](src/lib/auth-guard.ts).
   - Security headers (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-XSS-Protection`) are configured in [next.config.ts](next.config.ts).

---

## Getting Started

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and set:
   - `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `NEXTAUTH_SECRET`
   - `SUPER_ADMIN_EMAIL` & `SUPER_ADMIN_PASSWORD_HASH`
   - Optional: `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`, `CRM_WEBHOOK_URL`, `GOOGLE_SHEET_WEBHOOK_URL`
3. **Apply PostgreSQL Schema** (optional for Supabase database migration):
   Run [supabase/schema.sql](supabase/schema.sql) in your Supabase SQL Editor.
4. **Run locally**:
   ```bash
   npm run dev
   ```
5. **Build & verify**:
   ```bash
   npx tsc --noEmit
   npm run lint
   npm run build
   ```

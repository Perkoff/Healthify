import type { Metadata } from "next";
import { Poppins, DM_Sans } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-poppins",
  display: "swap",
  preload: true,
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-dm-sans",
  display: "swap",
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://brewback.example"
  ),
  title: "WhatsApp Marketing for Cafes & Restaurants | Get More Repeat Customers",
  description:
    "Every guest scans once, and WhatsApp keeps bringing them back, along with their friends. Automatic WhatsApp loyalty, welcome tokens, birthday offers, and group coupons for cafes and restaurants.",
  openGraph: {
    title: "WhatsApp Marketing for Cafes & Restaurants | Get More Repeat Customers",
    description:
      "Turn first-time visitors into regular customers automatically on WhatsApp. No app for guests, no staff effort, full control over every discount.",
    type: "website",
    siteName: "BrewBack",
  },
  twitter: {
    card: "summary_large_image",
    title: "WhatsApp Marketing for Cafes & Restaurants | Get More Repeat Customers",
    description:
      "Every guest scans once, and WhatsApp keeps bringing them back, along with their friends.",
  },
};

const softwareApplicationSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "BrewBack",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web, WhatsApp",
  description:
    "Automatic WhatsApp marketing and repeat-visit loyalty system for cafes and restaurants. Guests scan a QR code once, get a welcome token discount, and receive automated timed offers.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    description: "Free demo available [PLACEHOLDER]",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${poppins.variable} ${dmSans.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(softwareApplicationSchema),
          }}
        />
      </head>
      <body className="font-sans antialiased bg-[#F1EFDF] text-[#42506E]">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}

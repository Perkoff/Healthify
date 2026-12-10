import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt =
  "BrewBack — Automatic WhatsApp Marketing for Cafes & Restaurants";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          backgroundColor: "#F1EFDF",
          color: "#12244A",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "999px",
              backgroundColor: "#1A47AE",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "26px",
              fontWeight: 700,
              color: "#F1EFDF",
            }}
          >
            B
          </div>
          <span style={{ fontSize: "30px", fontWeight: 700 }}>BrewBack</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div
            style={{
              fontSize: "58px",
              fontWeight: 800,
              lineHeight: 1.1,
              color: "#12244A",
              maxWidth: "980px",
            }}
          >
            Turn First-Time Visitors into Regular Customers
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#42506E",
              maxWidth: "900px",
              lineHeight: 1.4,
            }}
          >
            Every guest scans once, and WhatsApp keeps bringing them back, along
            with their friends.
          </div>
        </div>

        <div style={{ display: "flex", gap: "16px" }}>
          <div
            style={{
              backgroundColor: "#1A47AE",
              color: "#F1EFDF",
              padding: "14px 28px",
              borderRadius: "999px",
              fontSize: "22px",
              fontWeight: 700,
            }}
          >
            Automatic WhatsApp Offers
          </div>
          <div
            style={{
              backgroundColor: "#E7E4D0",
              color: "#12244A",
              padding: "14px 28px",
              borderRadius: "999px",
              fontSize: "22px",
              fontWeight: 700,
            }}
          >
            No App • No Staff Effort
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}

"use client";

import React from "react";
import QRCode from "qrcode";
import { Download, Printer, ExternalLink } from "lucide-react";

interface QrCodeRendererProps {
  restaurantName: string;
  slug: string;
  qrCode: string;
  label: string;
  branchName: string;
}

export function QrCodeRenderer({
  restaurantName,
  slug,
  qrCode,
  label,
  branchName,
}: QrCodeRendererProps) {
  const [dataUrl, setDataUrl] = React.useState<string>("");
  const [joinUrl, setJoinUrl] = React.useState<string>(`/join/${slug}?qr=${encodeURIComponent(qrCode)}`);

  React.useEffect(() => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
    const fullUrl = `${origin}/join/${slug}?qr=${encodeURIComponent(qrCode)}`;
    setJoinUrl(fullUrl);
    QRCode.toDataURL(fullUrl, {
      width: 240,
      margin: 2,
      color: {
        dark: "#12244A",
        light: "#F8F7EE",
      },
    })
      .then(setDataUrl)
      .catch(() => {});
  }, [slug, qrCode]);

  const handleDownloadPng = () => {
    if (!dataUrl) return;
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `${slug}-${qrCode}.png`;
    link.click();
  };

  const escapeHtml = (str: string) =>
    str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const handlePrintPdf = () => {
    if (!dataUrl || !dataUrl.startsWith("data:image/png;base64,")) return;
    const w = window.open("", "_blank", "width=480,height=640");
    if (!w) return;
    const safeRestaurant = escapeHtml(restaurantName);
    const safeLabel = escapeHtml(label);
    const safeBranch = escapeHtml(branchName);
    const safeCode = escapeHtml(qrCode);
    w.document.write(`
      <html>
        <head><title>${safeRestaurant} — ${safeLabel} QR</title></head>
        <body style="font-family:sans-serif;text-align:center;padding:40px;background:#F1EFDF;color:#12244A;">
          <h2 style="margin-bottom:4px;">${safeRestaurant}</h2>
          <p style="margin-top:0;color:#42506E;">${safeBranch} • ${safeLabel}</p>
          <img src="${dataUrl}" alt="QR Code" style="width:260px;height:260px;border:8px solid #1A47AE;border-radius:16px;" />
          <p style="font-weight:bold;margin-top:16px;">Scan to unlock your Welcome Reward!</p>
          <p style="font-size:12px;color:#42506E;">Code: ${safeCode}</p>
          <script>window.onload = () => { window.print(); }</script>
        </body>
      </html>
    `);
    w.document.close();
  };

  return (
    <div className="rounded-[20px] bg-[#F8F7EE] border border-[#D4D3C6] p-4 flex flex-col items-center text-center shadow-sm">
      {dataUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={dataUrl}
          alt={`QR code for ${label}`}
          className="w-36 h-36 rounded-xl border border-[#D4D3C6]"
        />
      ) : (
        <div className="w-36 h-36 rounded-xl bg-[#E7E4D0] animate-pulse" />
      )}
      <p className="mt-3 font-heading font-bold text-sm text-[#12244A]">{label}</p>
      <p className="text-xs text-[#42506E]">
        {branchName} • <span className="font-mono">{qrCode}</span>
      </p>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={handleDownloadPng}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-pill bg-[#E7E4D0] hover:bg-[#D4D3C6] text-[#12244A] text-xs font-semibold"
        >
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          PNG
        </button>
        <button
          type="button"
          onClick={handlePrintPdf}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-pill bg-[#E7E4D0] hover:bg-[#D4D3C6] text-[#12244A] text-xs font-semibold"
        >
          <Printer className="w-3.5 h-3.5" aria-hidden="true" />
          PDF / Print
        </button>
        <a
          href={joinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-pill bg-[#1A47AE] text-[#F1EFDF] text-xs font-semibold"
        >
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          Open
        </a>
      </div>
    </div>
  );
}

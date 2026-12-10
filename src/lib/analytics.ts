"use client";

export type TrackingEventName =
  | "demo-click"
  | "form-submit"
  | "WhatsApp-click"
  | "token-flip";

export interface TrackingPayload {
  source?: string;
  label?: string;
  value?: string | number;
  [key: string]: string | number | boolean | undefined;
}

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(
  event: TrackingEventName,
  payload: TrackingPayload = {}
): void {
  if (typeof window === "undefined") return;

  const entry = {
    event,
    timestamp: new Date().toISOString(),
    ...payload,
  };

  // Push to GTM / GA4 dataLayer if present
  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push(entry);
  }
  if (typeof window.gtag === "function") {
    window.gtag("event", event, payload);
  }

  // Emit DOM event for diagnostics & testing
  window.dispatchEvent(new CustomEvent("brewback:track", { detail: entry }));

  if (process.env.NODE_ENV !== "production") {
    console.info(`[Analytics] ${event}`, payload);
  }
}

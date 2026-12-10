"use client";

import React from "react";
import { MessageCircle, Sparkles } from "lucide-react";
import { getWhatsAppDemoUrl } from "./DemoLeadForm";
import { trackEvent } from "@/lib/analytics";

interface FloatingActionsProps {
  onOpenDemo: (source: string) => void;
}

export function FloatingActions({ onOpenDemo }: FloatingActionsProps) {
  return (
    <>
      {/* Desktop / Tablet Floating WhatsApp Button */}
      <a
        href={getWhatsAppDemoUrl()}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent("WhatsApp-click", { source: "floating-button" })}
        aria-label="Chat with us on WhatsApp"
        className="hidden sm:inline-flex wa-float-bounce fixed bottom-6 right-6 z-40 items-center gap-2.5 rounded-pill bg-[#25D366] hover:bg-[#1fb957] text-[#0B1733] font-heading font-bold text-sm px-5 min-h-[50px] shadow-warm-hover border-2 border-[#F1EFDF] transition-colors"
      >
        <MessageCircle className="w-5 h-5" strokeWidth={2.3} aria-hidden="true" />
        <span>Chat with us</span>
      </a>

      {/* Mobile Sticky Bottom CTA Bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#F1EFDF]/95 backdrop-blur-md border-t border-[#D4D3C6] px-3 py-2.5 flex items-center gap-2.5 shadow-[0_-8px_24px_rgba(18, 36, 74,0.12)]">
        <button
          type="button"
          onClick={() => {
            trackEvent("demo-click", { source: "mobile-sticky-bar" });
            onOpenDemo("mobile-sticky-bar");
          }}
          className="flex-1 inline-flex items-center justify-center gap-2 rounded-pill bg-[#1A47AE] hover:bg-[#163A86] text-[#F1EFDF] font-heading font-bold text-sm min-h-[46px] shadow-sm"
        >
          <Sparkles className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
          Book a Free Demo
        </button>

        <a
          href={getWhatsAppDemoUrl()}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("WhatsApp-click", { source: "mobile-sticky-bar" })}
          aria-label="Chat with us on WhatsApp"
          className="inline-flex items-center justify-center gap-1.5 rounded-pill bg-[#25D366] text-[#0B1733] font-heading font-bold text-sm px-4 min-h-[46px]"
        >
          <MessageCircle className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
      </div>
    </>
  );
}

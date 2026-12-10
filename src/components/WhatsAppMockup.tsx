"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CheckCheck } from "lucide-react";

export interface WhatsAppBubbleProps {
  message: string;
  time?: string;
  badge?: string;
  ticksGreen?: boolean;
  showTyping?: boolean;
  compact?: boolean;
}

export function WhatsAppBubble({
  message,
  time = "4:15 PM",
  badge,
  ticksGreen = true,
  compact = false,
}: WhatsAppBubbleProps) {
  return (
    <div
      className={`relative rounded-2xl rounded-tr-sm bg-[#DCF8C6] text-[#12244A] shadow-sm border border-[#cbe9b2] ${
        compact ? "px-3 py-2 text-xs" : "px-4 py-3 text-sm"
      }`}
    >
      {badge && (
        <span className="inline-block mb-1 px-2 py-0.5 rounded-full bg-[#1A47AE]/15 text-[#12244A] font-semibold text-[11px]">
          {badge}
        </span>
      )}
      <p className="leading-relaxed whitespace-pre-line">{message}</p>
      <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#4A5672]">
        <span>{time}</span>
        <CheckCheck
          className={`w-3.5 h-3.5 ${
            ticksGreen ? "text-[#25D366]" : "text-[#6F7A9A]"
          }`}
          strokeWidth={2.3}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

export interface WhatsAppChatCardProps {
  cafeName?: string;
  statusText?: string;
  messages: Array<{
    id: string;
    text: string;
    time: string;
    badge?: string;
    isOfferCard?: boolean;
    offerTitle?: string;
    offerCode?: string;
    offerValidity?: string;
  }>;
  animateSequence?: boolean;
  className?: string;
}

export function WhatsAppChatCard({
  cafeName = "Brew & Bite Cafe [PLACEHOLDER]",
  statusText = "Automated WhatsApp • Online",
  messages,
  animateSequence = false,
  className = "",
}: WhatsAppChatCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const [ticksTurnedGreen, setTicksTurnedGreen] = React.useState(!animateSequence);
  const [showTyping, setShowTyping] = React.useState(animateSequence && !shouldReduceMotion);

  React.useEffect(() => {
    if (!animateSequence || shouldReduceMotion) {
      setShowTyping(false);
      setTicksTurnedGreen(true);
      return;
    }
    const typingTimer = setTimeout(() => setShowTyping(false), 1100);
    const tickTimer = setTimeout(() => setTicksTurnedGreen(true), 1750);
    return () => {
      clearTimeout(typingTimer);
      clearTimeout(tickTimer);
    };
  }, [animateSequence, shouldReduceMotion]);

  return (
    <div
      className={`overflow-hidden rounded-[24px] border-4 border-[#12244A] bg-[#ECE5DD] shadow-phone ${className}`}
    >
      {/* WhatsApp Header */}
      <div className="bg-[#0F6E61] text-[#F1EFDF] px-4 py-3 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-[#1A47AE] text-[#F1EFDF] font-heading font-bold flex items-center justify-center text-sm shrink-0">
          B&B
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-heading font-semibold text-sm truncate flex items-center gap-1.5">
            <span>{cafeName}</span>
            <span
              className="inline-block w-2 h-2 rounded-full bg-[#25D366]"
              aria-hidden="true"
            />
          </div>
          <p className="text-[11px] text-[#E6F4F1] truncate">{statusText}</p>
        </div>
      </div>

      {/* Chat Area */}
      <div
        className="p-3.5 space-y-2.5 min-h-[250px] flex flex-col justify-end"
        style={{
          backgroundImage:
            "radial-gradient(rgba(18, 36, 74,0.06) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      >
        <div className="mx-auto px-2.5 py-0.5 rounded-full bg-[#F1EFDF]/80 text-[10px] font-medium text-[#5969A4]">
          Today
        </div>

        {showTyping && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="self-start bg-[#F6F4E8] px-3 py-2 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-1"
            aria-label="Cafe is sending a message"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#6F7A9A] animate-bounce [animation-delay:0ms]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#6F7A9A] animate-bounce [animation-delay:150ms]" />
            <span className="w-1.5 h-1.5 rounded-full bg-[#6F7A9A] animate-bounce [animation-delay:300ms]" />
          </motion.div>
        )}

        {messages.map((msg, idx) => (
          <motion.div
            key={msg.id}
            initial={
              animateSequence && !shouldReduceMotion
                ? { opacity: 0, y: 12, scale: 0.96 }
                : false
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.45,
              delay: animateSequence && !shouldReduceMotion ? 0.55 + idx * 0.45 : 0,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="self-end max-w-[92%]"
          >
            {msg.isOfferCard ? (
              <div className="rounded-2xl rounded-tr-sm bg-[#DCF8C6] border border-[#cbe9b2] p-2.5 shadow-sm text-[#12244A]">
                <div className="rounded-xl bg-[#F1EFDF] border border-[#E7E4D0] p-2.5 mb-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wide text-[#163A86]">
                      Guest Reward
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#8EA6E8]/30 text-[#12244A]">
                      {msg.offerCode || "TOKEN #7"}
                    </span>
                  </div>
                  <p className="font-heading font-bold text-base text-[#12244A] mt-1">
                    {msg.offerTitle || "15% OFF Next Order"}
                  </p>
                  <p className="text-[11px] text-[#5969A4] mt-0.5">
                    {msg.offerValidity || "Valid for 10 days • Show at counter"}
                  </p>
                </div>
                <p className="text-xs leading-relaxed px-1">{msg.text}</p>
                <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-[#4A5672]">
                  <span>{msg.time}</span>
                  <CheckCheck
                    className={`w-3.5 h-3.5 transition-colors duration-500 ${
                      ticksTurnedGreen ? "text-[#25D366]" : "text-[#6F7A9A]"
                    }`}
                    strokeWidth={2.3}
                    aria-hidden="true"
                  />
                </div>
              </div>
            ) : (
              <WhatsAppBubble
                message={msg.text}
                time={msg.time}
                badge={msg.badge}
                ticksGreen={ticksTurnedGreen}
              />
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

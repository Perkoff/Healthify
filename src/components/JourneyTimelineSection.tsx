"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Clock,
  BellRing,
  TrendingUp,
  Sparkles,
  Cake,
  Users,
} from "lucide-react";
import { SectionHeading, FRIENDLY_EASE } from "./MotionPrimitives";
import { WhatsAppBubble } from "./WhatsAppMockup";

interface JourneyNode {
  timing: string;
  title: string;
  goal: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  whatsappText: string;
  whatsappTime: string;
}

const nodes: JourneyNode[] = [
  {
    timing: "3 hours after",
    title: "Warm Thank-You + 10-Day Offer",
    goal: "Catch them while the great memory is still fresh.",
    icon: Clock,
    whatsappText:
      "Hi Riya, thank you for visiting Brew & Bite today! Here is a special offer for you, valid for the next 10 days.",
    whatsappTime: "6:30 PM",
  },
  {
    timing: "Day 7",
    title: "Friendly Expiry Reminder",
    goal: "Nudge them back before the weekend rush.",
    icon: BellRing,
    whatsappText: "Your offer ends in 3 days. See you soon!",
    whatsappTime: "11:00 AM",
  },
  {
    timing: "After 2nd visit",
    title: "Slightly Better Offer",
    goal: "Reward the second visit so it becomes a habit.",
    icon: TrendingUp,
    whatsappText:
      "Welcome back, Riya! Visit #2 unlocked 15% OFF or a free pastry add-on next time.",
    whatsappTime: "7:15 PM",
  },
  {
    timing: "After every visit",
    title: "Fresh Offer, Growing Reward",
    goal: "Keep every visit feeling exciting and appreciated.",
    icon: Sparkles,
    whatsappText:
      "Thanks for stopping by again! Your loyalty tier just unlocked a fresh member treat.",
    whatsappTime: "5:45 PM",
  },
  {
    timing: "7 or 15 days before birthday",
    title: "Exclusive Birthday Offer",
    goal: "Turn birthdays into big, high-bill table celebrations.",
    icon: Cake,
    whatsappText: "Happy early birthday! Enjoy a free dessert on us.",
    whatsappTime: "10:00 AM",
  },
  {
    timing: "After several visits",
    title: '"Bring Your Friends" Coupon',
    goal: "Turn your regulars into your best word-of-mouth marketers.",
    icon: Users,
    whatsappText: "Bring 2 friends and enjoy a free item for the table.",
    whatsappTime: "4:00 PM",
  },
];

export function JourneyTimelineSection() {
  const reduce = useReducedMotion();

  return (
    <section className="py-16 md:py-24 bg-[#F1EFDF] overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Automatic Follow-Up Journey"
          title="What happens after the first visit"
          subtitle="Once a guest scans once, WhatsApp gently stays in touch at the exact moments that bring them back."
        />

        {/* Desktop Horizontal Connecting Line + 3x2 / Scrollable Horizontal Grid */}
        <div className="relative mt-14">
          {/* Animated SVG line across desktop */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1120 12"
            fill="none"
            className="hidden md:block w-full h-3 mb-6"
            preserveAspectRatio="none"
          >
            <line
              x1="20"
              y1="6"
              x2="1100"
              y2="6"
              stroke="#D4D3C6"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <motion.line
              x1="20"
              y1="6"
              x2="1100"
              y2="6"
              stroke="#1A47AE"
              strokeWidth="4"
              strokeLinecap="round"
              initial={{ pathLength: reduce ? 1 : 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 1.2, ease: FRIENDLY_EASE }}
            />
          </svg>

          {/* Horizontal Scroll Track on Desktop / Vertical Timeline on Mobile */}
          <div className="relative pl-6 md:pl-0 border-l-2 md:border-l-0 border-[#1A47AE] space-y-6 md:space-y-0 md:grid md:grid-cols-3 lg:grid-cols-6 md:gap-4">
            {nodes.map((node, index) => {
              const Icon = node.icon;
              return (
                <motion.article
                  key={node.timing}
                  initial={
                    reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.94 }
                  }
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.5,
                    delay: reduce ? 0 : index * 0.09,
                    ease: FRIENDLY_EASE,
                  }}
                  className="relative rounded-[20px] bg-[#F8F7EE] border border-[#D4D3C6] p-4 shadow-warm hover:shadow-warm-hover hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                >
                  {/* Mobile timeline dot */}
                  <span
                    aria-hidden="true"
                    className="md:hidden absolute -left-[33px] top-6 w-4 h-4 rounded-full bg-[#1A47AE] ring-4 ring-[#F1EFDF]"
                  />

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-[#1A47AE]/15 text-[#163A86] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#E7E4D0] text-[#12244A] text-right">
                        {node.timing}
                      </span>
                    </div>

                    <h3 className="font-heading font-bold text-base text-[#12244A] leading-snug">
                      {node.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#42506E] leading-relaxed">
                      {node.goal}
                    </p>
                  </div>

                  {/* Mini WhatsApp Bubble Preview */}
                  <div className="mt-4 pt-3 border-t border-[#E7E4D0]">
                    <div className="rounded-xl bg-[#ECE5DD] p-2">
                      <WhatsAppBubble
                        compact
                        message={node.whatsappText}
                        time={node.whatsappTime}
                      />
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

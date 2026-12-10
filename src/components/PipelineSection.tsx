"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  UserPlus,
  QrCode,
  Ticket,
  ClipboardCheck,
  Utensils,
  MessageCircle,
  Repeat,
  ArrowRight,
} from "lucide-react";
import { SectionHeading, FadeUp, FRIENDLY_EASE } from "./MotionPrimitives";

const pipelineNodes = [
  { label: "New Guest", icon: UserPlus, auto: false },
  { label: "Scan QR", icon: QrCode, auto: false },
  { label: "Token + Discount", icon: Ticket, auto: true },
  { label: "Fill Details", icon: ClipboardCheck, auto: false },
  { label: "Order + Pay", icon: Utensils, auto: false },
  { label: "3-Hour Message", icon: MessageCircle, auto: true },
  { label: "Return Offers", icon: Repeat, auto: true },
];

export function PipelineSection() {
  const reduce = useReducedMotion();

  return (
    <section className="py-16 md:py-24 bg-[#E7E4D0]/65 border-y border-[#D4D3C6] overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="The Complete Loop"
          title="How the whole pipeline flows"
          subtitle="From a walk-in guest to an automated repeat cycle — all running quietly in the background."
        />

        {/* Legend */}
        <FadeUp delay={0.05} className="mt-6 flex justify-center">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-pill bg-[#F8F7EE] border border-[#1A47AE]/50 shadow-sm text-xs sm:text-sm font-semibold text-[#12244A]">
            <span
              className="w-3.5 h-3.5 rounded-full bg-[#1A47AE] shrink-0"
              aria-hidden="true"
            />
            Orange = runs automatically, no effort from you or your staff
          </div>
        </FadeUp>

        {/* Flow Diagram */}
        <div className="mt-10 relative">
          <div className="grid grid-cols-2 xs:grid-cols-3 md:grid-cols-7 gap-3 sm:gap-4 items-stretch">
            {pipelineNodes.map((node, index) => {
              const Icon = node.icon;
              return (
                <motion.div
                  key={node.label}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.45,
                    delay: reduce ? 0 : index * 0.08,
                    ease: FRIENDLY_EASE,
                  }}
                  className="relative flex items-center"
                >
                  <div
                    className={`w-full h-full rounded-[18px] p-4 border-2 flex flex-col items-center text-center justify-center gap-2.5 shadow-warm ${
                      node.auto
                        ? "bg-[#1A47AE] border-[#163A86] text-[#F1EFDF]"
                        : "bg-[#F8F7EE] border-[#D4D3C6] text-[#12244A]"
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        node.auto
                          ? "bg-[#F1EFDF]/90 text-[#163A86]"
                          : "bg-[#E7E4D0] text-[#12244A]"
                      }`}
                    >
                      <Icon className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
                    </div>
                    <span className="font-heading font-bold text-xs sm:text-sm leading-tight">
                      {node.label}
                    </span>
                    {node.auto && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0B1733]/15">
                        Automatic
                      </span>
                    )}
                  </div>

                  {index < pipelineNodes.length - 1 && (
                    <ArrowRight
                      className="hidden md:block w-4 h-4 text-[#163A86] shrink-0 -mr-3 ml-0.5 z-10"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Looping Return Cycle Dashed Arrow */}
          <div className="mt-6 flex flex-col items-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 900 56"
              fill="none"
              className="w-full max-w-4xl h-12"
            >
              <path
                d="M840 6 C840 42, 60 42, 60 12"
                stroke="#1A47AE"
                strokeWidth="3"
                strokeDasharray="8 8"
                strokeLinecap="round"
                className="animate-dash-flow"
              />
              <path
                d="M52 20 L60 8 L69 19"
                stroke="#1A47AE"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className=" -mt-2 px-4 py-1 rounded-full bg-[#12244A] text-[#F1EFDF] text-xs font-heading font-semibold">
              Repeat Cycle: Guests come back, bring friends, and scan again
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

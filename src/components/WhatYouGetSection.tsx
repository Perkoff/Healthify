"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Database,
  Repeat,
  TrendingUp,
  Clock4,
  Sliders,
  BarChart3,
} from "lucide-react";
import {
  SectionHeading,
  StaggerGrid,
  StaggerItem,
  FadeUp,
  CountUpNumber,
  FRIENDLY_EASE,
} from "./MotionPrimitives";

const outcomeCards = [
  {
    icon: Database,
    title: "Growing customer list = your asset",
    desc: "Collect verified names, WhatsApp numbers, birthdays, and emails that belong to your cafe — not a third-party delivery app.",
  },
  {
    icon: Repeat,
    title: "More repeat visits",
    desc: "Timed thank-yous and gentle 7-day reminders bring first-time visitors back before they forget you.",
  },
  {
    icon: TrendingUp,
    title: "Higher sales",
    desc: "Loyal regulars, birthday table bookings, and Bring Your Friends group visits naturally lift your average ticket.",
  },
  {
    icon: Clock4,
    title: "Less work, zero staff effort",
    desc: "Your baristas and servers never have to ask for phone numbers or send manual follow-up texts.",
  },
  {
    icon: Sliders,
    title: "Full control over every offer",
    desc: "Set your exact percentages, freebies, validity windows, and maximum rupee/dollar caps anytime.",
  },
];

const chartColumns = [
  { label: "Month 1", height: 34 },
  { label: "Month 2", height: 52 },
  { label: "Month 3", height: 70 },
  { label: "Month 4", height: 88 },
];

export function WhatYouGetSection() {
  const reduce = useReducedMotion();

  return (
    <section
      id="features"
      className="py-16 md:py-24 bg-[#E7E4D0]/65 border-y border-[#D4D3C6]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="What You Get"
          title="A compounding loyalty engine you actually own"
          subtitle="Simple tools that quietly grow your customer list and repeat revenue week after week."
        />

        {/* 5 Feature Cards */}
        <StaggerGrid className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {outcomeCards.map((card) => {
            const Icon = card.icon;
            return (
              <StaggerItem key={card.title}>
                <div className="h-full rounded-[22px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 sm:p-7 shadow-warm hover:shadow-warm-hover hover:-translate-y-1 transition-all duration-300">
                  <div className="w-12 h-12 rounded-2xl bg-[#1A47AE]/15 text-[#163A86] flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6" strokeWidth={2} aria-hidden="true" />
                  </div>
                  <h3 className="font-heading font-bold text-xl text-[#12244A]">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-sm sm:text-base text-[#42506E] leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </StaggerItem>
            );
          })}

          {/* 6th Grid Slot: Visual Impact Counter + Bar Chart Card (Placeholders Clearly Marked) */}
          <StaggerItem>
            <div className="h-full rounded-[22px] bg-[#12244A] text-[#F1EFDF] p-6 sm:p-7 shadow-warm flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#8EA6E8]">
                    <BarChart3 className="w-4 h-4" aria-hidden="true" />
                    Illustrative Growth
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#1A47AE]/25 text-[#BFCDF2] text-[10px] font-bold">
                    [ADD REAL DATA]
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-[#0B1733] p-3 border border-[#F1EFDF]/10">
                    <p className="font-heading font-bold text-2xl text-[#8EA6E8]">
                      <CountUpNumber target={0} suffix="%" />
                    </p>
                    <p className="text-[11px] text-[#B3B6B5] mt-0.5">
                      Repeat visits [ADD REAL DATA]
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#0B1733] p-3 border border-[#F1EFDF]/10">
                    <p className="font-heading font-bold text-2xl text-[#8EA6E8]">
                      <CountUpNumber target={0} suffix="+" />
                    </p>
                    <p className="text-[11px] text-[#B3B6B5] mt-0.5">
                      Guest list size [ADD REAL DATA]
                    </p>
                  </div>
                </div>
              </div>

              {/* Animated Illustrative Bar Chart */}
              <div className="mt-6">
                <div
                  className="h-24 flex items-end justify-between gap-3 px-2 border-b border-[#F1EFDF]/20 pb-1"
                  aria-label="Illustrative repeat guest growth chart placeholder"
                >
                  {chartColumns.map((col, i) => (
                    <div
                      key={col.label}
                      className="flex-1 flex flex-col items-center justify-end h-full"
                    >
                      <motion.div
                        initial={reduce ? { height: `${col.height}%` } : { height: 0 }}
                        whileInView={{ height: `${col.height}%` }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{
                          duration: 0.65,
                          delay: reduce ? 0 : i * 0.1,
                          ease: FRIENDLY_EASE,
                        }}
                        className="w-full max-w-[36px] rounded-t-lg bg-gradient-to-t from-[#163A86] to-[#1A47AE]"
                      />
                    </div>
                  ))}
                </div>
                <div className="flex justify-between px-2 mt-1.5 text-[10px] text-[#B3B6B5]">
                  {chartColumns.map((col) => (
                    <span key={col.label} className="flex-1 text-center">
                      {col.label}
                    </span>
                  ))}
                </div>
                <FadeUp className="mt-2">
                  <p className="text-[11px] text-[#B3B6B5]/90 text-center">
                    Illustrative curve — replace with your cafe metrics [ADD REAL DATA].
                  </p>
                </FadeUp>
              </div>
            </div>
          </StaggerItem>
        </StaggerGrid>
      </div>
    </section>
  );
}

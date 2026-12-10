"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Trophy, Gift, Star, Users, Sparkles } from "lucide-react";
import { SectionHeading, FadeUp, FRIENDLY_EASE } from "./MotionPrimitives";

const ladderSteps = [
  {
    step: "1st Visit",
    reward: "Welcome Discount",
    detail: "Instant token surprise on the spot (e.g. 10% OFF or Free Cookie).",
    heightClass: "md:mt-36",
    bgClass: "bg-[#F8F7EE] border-[#D4D3C6]",
    badge: "Hook",
  },
  {
    step: "2nd Visit",
    reward: "X% Off or Free Add-On",
    detail: "A slightly better reward waiting for them to build the repeat habit.",
    heightClass: "md:mt-24",
    bgClass: "bg-[#F8F7EE] border-[#1A47AE]/50",
    badge: "Habit",
  },
  {
    step: "3rd Visit+",
    reward: "Bigger Offers & Free Items",
    detail: "Loyal-guest deals, free drinks or pastries, VIP treatment.",
    heightClass: "md:mt-12",
    bgClass: "bg-[#F8F7EE] border-[#1A47AE]",
    badge: "Loyal Guest",
  },
  {
    step: "Birthday",
    reward: "Special Birthday Gift",
    detail: "Sent 7 or 15 days early so they celebrate at your tables.",
    heightClass: "md:mt-0",
    bgClass: "bg-gradient-to-b from-[#1A47AE]/20 to-[#F8F7EE] border-2 border-[#1A47AE]",
    badge: "Celebration",
    hasTopTrophy: true,
  },
];

export function RewardsLadderSection() {
  const reduce = useReducedMotion();

  return (
    <section
      id="rewards"
      className="py-16 md:py-24 bg-[#E7E4D0]/65 border-y border-[#D4D3C6]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="The Rewards Ladder"
          title="Better rewards every time they come back"
          subtitle="Guests see their perks grow with every visit — turning occasional drop-ins into lifelong regulars."
        />

        {/* Staircase Graphic */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5 items-end">
          {ladderSteps.map((item, idx) => (
            <motion.div
              key={item.step}
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.55,
                delay: reduce ? 0 : idx * 0.12,
                ease: FRIENDLY_EASE,
              }}
              whileHover={
                reduce
                  ? undefined
                  : { y: -5, boxShadow: "0 18px 40px rgba(26, 71, 174,0.22)" }
              }
              className={`relative rounded-[22px] border p-6 shadow-warm transition-shadow ${item.heightClass} ${item.bgClass}`}
            >
              {item.hasTopTrophy && (
                <motion.div
                  animate={reduce ? undefined : { y: [0, -6, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -top-6 right-5 w-12 h-12 rounded-2xl bg-[#8EA6E8] text-[#12244A] flex items-center justify-center shadow-warm border-2 border-[#F1EFDF]"
                >
                  <Trophy className="w-6 h-6" strokeWidth={2.2} aria-hidden="true" />
                </motion.div>
              )}

              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="px-3 py-1 rounded-full bg-[#1A47AE] text-[#F1EFDF] font-heading font-bold text-xs">
                  {item.step}
                </span>
                <span className="text-xs font-semibold text-[#5969A4] inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-[#8EA6E8] fill-[#8EA6E8]" aria-hidden="true" />
                  {item.badge}
                </span>
              </div>

              <h3 className="font-heading font-bold text-xl text-[#12244A]">
                {item.reward}
              </h3>
              <p className="mt-2 text-sm text-[#42506E] leading-relaxed">
                {item.detail}
              </p>

              {/* Step Bar Visual */}
              <div className="mt-5 h-2 rounded-full bg-[#E7E4D0] overflow-hidden">
                <motion.div
                  initial={reduce ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: 0.2 + idx * 0.1 }}
                  style={{ width: `${(idx + 1) * 25}%` }}
                  className="h-full origin-left rounded-full bg-[#1A47AE]"
                />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Frequent Guest Badge + Owner Note */}
        <FadeUp delay={0.15} className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 rounded-[20px] bg-[#F8F7EE] border-2 border-[#8EA6E8] p-5 sm:p-6 shadow-warm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#8EA6E8]/30 text-[#12244A] flex items-center justify-center shrink-0">
              <Users className="w-6 h-6 text-[#163A86]" strokeWidth={2.2} aria-hidden="true" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#163A86]">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Unlocked Automatically
              </span>
              <p className="font-heading font-bold text-lg text-[#12244A]">
                Frequent guest: Bring Your Friends
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-pill bg-[#E7E4D0] text-[#12244A] font-heading font-semibold text-sm">
            <Gift className="w-4 h-4 text-[#163A86]" strokeWidth={2.2} aria-hidden="true" />
            You choose the rewards.
          </div>
        </FadeUp>
      </div>
    </section>
  );
}

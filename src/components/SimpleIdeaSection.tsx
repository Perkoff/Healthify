"use client";

import React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { UserX, QrCode, MessageCircle, ArrowRight } from "lucide-react";
import { FadeUp, SectionHeading, FRIENDLY_EASE } from "./MotionPrimitives";

export function SimpleIdeaSection() {
  const reduce = useReducedMotion();

  return (
    <section
      id="the-idea"
      className="py-16 md:py-24 bg-[#E7E4D0]/65 border-y border-[#D4D3C6]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="The Simple Idea"
          title="Stop losing great guests after their first coffee"
          subtitle="Every guest scans once, and WhatsApp keeps bringing them back, along with their friends."
        />

        {/* Before / After Split Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          {/* BEFORE */}
          <FadeUp className="md:col-span-5" delay={0.05}>
            <div className="h-full rounded-[24px] bg-[#F1EFDF] border border-[#D4D3C6] p-6 sm:p-8 shadow-warm flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4D3C6]/60 text-[#42506E] text-xs font-bold uppercase tracking-wider">
                  Without BrewBack
                </div>
                <h3 className="mt-4 font-heading font-bold text-xl sm:text-[24px] text-[#12244A]">
                  One visit, and gone forever
                </h3>
                <p className="mt-3 text-base text-[#42506E] leading-relaxed">
                  Most cafes lose a new customer after the first visit, because they never
                  get the phone number.
                </p>
              </div>

              {/* Faded Guest Walking Out Visual */}
              <div className="mt-8 rounded-2xl bg-[#E7E4D0]/50 border border-dashed border-[#6F7A9A]/45 p-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 opacity-60">
                  <div className="w-12 h-12 rounded-full bg-[#D4D3C6] flex items-center justify-center text-[#42506E]">
                    <UserX className="w-6 h-6" strokeWidth={2} aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-heading font-semibold text-sm text-[#12244A]">
                      Walk-in Guest
                    </p>
                    <p className="text-xs text-[#5969A4]">Paid &amp; walked out the door</p>
                  </div>
                </div>
                <span className="text-xs font-semibold px-3 py-1 rounded-full bg-[#D4D3C6] text-[#42506E]">
                  No contact saved
                </span>
              </div>
            </div>
          </FadeUp>

          {/* Animated Bridge Arrow */}
          <div className="hidden md:flex md:col-span-2 items-center justify-center">
            <motion.div
              initial={reduce ? false : { scale: 0.85, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, ease: FRIENDLY_EASE }}
              className="flex flex-col items-center gap-2 text-center"
            >
              <div className="w-14 h-14 rounded-full bg-[#1A47AE] text-[#F1EFDF] flex items-center justify-center shadow-orange-glow">
                <ArrowRight className="w-6 h-6" strokeWidth={2.5} aria-hidden="true" />
              </div>
              <span className="text-xs font-heading font-bold uppercase tracking-wider text-[#163A86]">
                1 QR Scan
              </span>
            </motion.div>
          </div>

          {/* AFTER */}
          <FadeUp className="md:col-span-5" delay={0.15}>
            <div className="h-full rounded-[24px] bg-[#F8F7EE] border-2 border-[#1A47AE] p-6 sm:p-8 shadow-warm flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A47AE] text-[#F1EFDF] text-xs font-bold uppercase tracking-wider">
                  With BrewBack
                </div>
                <h3 className="mt-4 font-heading font-bold text-xl sm:text-[24px] text-[#12244A]">
                  Linked to your cafe automatically
                </h3>
                <p className="mt-3 text-base text-[#42506E] leading-relaxed">
                  Every new guest scans one QR, gets a welcome discount and shares their
                  details. WhatsApp does the rest.
                </p>
              </div>

              {/* Guest Linked by Glowing Orange Line */}
              <div className="mt-8 rounded-2xl bg-[#F1EFDF] border border-[#1A47AE]/40 p-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-col items-center text-center">
                    <div className="w-11 h-11 rounded-full bg-[#1A47AE]/20 text-[#163A86] flex items-center justify-center">
                      <QrCode className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
                    </div>
                    <span className="mt-1 text-[11px] font-semibold text-[#12244A]">
                      Guest Scans
                    </span>
                  </div>

                  {/* Glowing Orange Line */}
                  <div className="flex-1 px-2 relative flex items-center">
                    <motion.div
                      initial={reduce ? false : { scaleX: 0 }}
                      whileInView={{ scaleX: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.7, delay: 0.2, ease: FRIENDLY_EASE }}
                      className="h-1.5 w-full origin-left rounded-full bg-[#1A47AE] shadow-[0_0_12px_rgba(26, 71, 174,0.65)]"
                    />
                  </div>

                  <div className="flex flex-col items-center text-center">
                    <div className="w-11 h-11 rounded-full bg-[#25D366]/20 text-[#0F6E61] flex items-center justify-center">
                      <MessageCircle className="w-5 h-5" strokeWidth={2} aria-hidden="true" />
                    </div>
                    <span className="mt-1 text-[11px] font-semibold text-[#12244A]">
                      Repeat Visits
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </FadeUp>
        </div>

        {/* Warm Cafe Photography Strip */}
        <FadeUp delay={0.2} className="mt-10">
          <div className="rounded-[24px] overflow-hidden bg-[#F8F7EE] border border-[#D4D3C6] shadow-warm grid grid-cols-1 md:grid-cols-12 items-center">
            <div className="md:col-span-6 relative h-64 sm:h-80 w-full">
              <Image
                src="/images/cafe-qr-scan.jpg"
                alt="Guest scanning a tabletop QR standee next to a latte and croissant"
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                loading="lazy"
              />
            </div>
            <div className="md:col-span-6 p-6 sm:p-10">
              <span className="text-xs font-bold uppercase tracking-wider text-[#163A86]">
                Zero friction at the table
              </span>
              <h3 className="mt-2 font-heading font-bold text-xl sm:text-2xl text-[#12244A]">
                A tiny QR card on your table or counter does the whole introduction
              </h3>
              <p className="mt-3 text-base text-[#42506E] leading-relaxed">
                Guests don&apos;t need to download an app or create a password. They scan
                once while waiting for their order and unlock an instant welcome reward.
              </p>
            </div>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}

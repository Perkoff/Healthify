"use client";

import React from "react";
import Image from "next/image";
import { Users, Receipt, RefreshCw, Ticket } from "lucide-react";
import { SectionHeading, StaggerGrid, StaggerItem, FadeUp } from "./MotionPrimitives";

const benefits = [
  {
    icon: Users,
    title: "New customers at almost no cost",
    desc: "Instead of paying for social ads, your happiest guests introduce their friends to your cafe.",
  },
  {
    icon: Receipt,
    title: "Bigger bills from groups",
    desc: "One table coupon brings 2 or 3 people together — more coffees, snacks, and shared desserts.",
  },
  {
    icon: RefreshCw,
    title: "Cycle keeps growing: new guests scan the same QR.",
    desc: "Friends at the table scan the tabletop QR too, enter their details, and join your repeat loop.",
  },
];

export function BringFriendsSection() {
  return (
    <section className="py-16 md:py-24 bg-[#F1EFDF]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Built-in Word of Mouth"
          title="Bring Your Friends — and multiply your tables"
          subtitle="After several visits, loyal guests unlock a shareable group coupon that turns one regular into a full table."
        />

        <div className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          {/* Left Visual: Cafe Friends Photo + Table Coupon Overlay */}
          <FadeUp className="md:col-span-6">
            <div className="relative rounded-[24px] overflow-hidden border-2 border-[#D4D3C6] shadow-warm bg-[#F8F7EE]">
              <div className="relative h-72 sm:h-96 w-full">
                <Image
                  src="/images/cafe-friends-table.jpg"
                  alt="Three smiling friends sharing coffee and pastries at a cafe table"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover"
                  loading="lazy"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#12244A]/75 via-[#12244A]/15 to-transparent"
                />
              </div>

              {/* Coupon Ticket Floating Between Them */}
              <div className="relative -mt-14 mx-4 mb-4 sm:mx-6 sm:mb-6 rounded-[20px] bg-[#F8F7EE] border-2 border-dashed border-[#1A47AE] p-4 sm:p-5 shadow-warm flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#1A47AE] text-[#F1EFDF] flex items-center justify-center shrink-0">
                    <Ticket className="w-6 h-6" strokeWidth={2.2} aria-hidden="true" />
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#163A86]">
                      Group Coupon • VIP Regulars
                    </span>
                    <p className="font-heading font-bold text-base sm:text-lg text-[#12244A]">
                      Bring 2 friends &amp; get a free item for the table
                    </p>
                  </div>
                </div>
                <span className="hidden sm:inline-block px-3 py-1 rounded-full bg-[#25D366]/20 text-[#0F6E61] text-xs font-bold shrink-0">
                  WhatsApp Ticket
                </span>
              </div>
            </div>
          </FadeUp>

          {/* Right: 3 Benefit Cards */}
          <StaggerGrid className="md:col-span-6 space-y-5">
            {benefits.map((b) => {
              const Icon = b.icon;
              return (
                <StaggerItem key={b.title}>
                  <div className="rounded-[20px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 shadow-warm hover:shadow-warm-hover hover:-translate-y-1 transition-all duration-300 flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-[#1A47AE]/15 text-[#163A86] flex items-center justify-center shrink-0">
                      <Icon className="w-6 h-6" strokeWidth={2} aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-lg sm:text-xl text-[#12244A]">
                        {b.title}
                      </h3>
                      <p className="mt-1.5 text-sm sm:text-base text-[#42506E] leading-relaxed">
                        {b.desc}
                      </p>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </div>
    </section>
  );
}

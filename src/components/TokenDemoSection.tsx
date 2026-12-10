"use client";

import React from "react";
import dynamic from "next/dynamic";
import confetti from "canvas-confetti";
import { motion, useReducedMotion } from "framer-motion";
import { Sparkles, RotateCw, Ticket, Gift } from "lucide-react";
import { SectionHeading, FadeUp, FRIENDLY_EASE } from "./MotionPrimitives";
import { tokenConfettiLottie } from "@/lib/lottie-animations";
import { trackEvent } from "@/lib/analytics";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

interface TokenOutcome {
  tokenNum: number;
  discountNum: number | null;
  headline: string;
  sublabel: string;
}

const TOKEN_POOL: TokenOutcome[] = [
  {
    tokenNum: 7,
    discountNum: 15,
    headline: "15% OFF",
    sublabel: "on today's coffee & food",
  },
  {
    tokenNum: 3,
    discountNum: 10,
    headline: "10% OFF",
    sublabel: "your entire table bill",
  },
  {
    tokenNum: 12,
    discountNum: null,
    headline: "Free Cookie",
    sublabel: "freshly baked with any drink",
  },
  {
    tokenNum: 9,
    discountNum: 20,
    headline: "20% OFF",
    sublabel: "welcome lucky reward",
  },
];

export function TokenDemoSection() {
  const [flipped, setFlipped] = React.useState(false);
  const [outcomeIndex, setOutcomeIndex] = React.useState(0);
  const [displayCount, setDisplayCount] = React.useState(0);
  const [showLottieConfetti, setShowLottieConfetti] = React.useState(false);
  const reduce = useReducedMotion();

  const currentOutcome = TOKEN_POOL[outcomeIndex];

  const triggerFlip = () => {
    if (flipped) {
      // Flip back and cycle next token
      setFlipped(false);
      setShowLottieConfetti(false);
      setOutcomeIndex((prev) => (prev + 1) % TOKEN_POOL.length);
      return;
    }

    const nextIdx = outcomeIndex;
    const chosen = TOKEN_POOL[nextIdx];
    setFlipped(true);

    trackEvent("token-flip", {
      token: chosen.tokenNum,
      reward: chosen.headline,
    });

    if (!reduce) {
      setShowLottieConfetti(true);
      try {
        confetti({
          particleCount: 55,
          spread: 70,
          origin: { y: 0.65 },
          colors: ["#1A47AE", "#8EA6E8", "#F1EFDF", "#25D366"],
        });
      } catch {
        // Ignore if canvas unavailable
      }
    }

    // Count up number
    const targetNum = chosen.discountNum ?? chosen.tokenNum;
    if (reduce) {
      setDisplayCount(targetNum);
      return;
    }

    let frame = 0;
    const start = performance.now();
    const duration = 650;
    const step = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setDisplayCount(Math.round(targetNum * (1 - Math.pow(1 - p, 3))));
      if (p < 1) {
        frame = requestAnimationFrame(step);
      }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  };

  return (
    <section
      id="token-demo"
      className="py-16 md:py-24 bg-[#E7E4D0]/70 border-y border-[#D4D3C6] overflow-hidden"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Interactive Guest Experience"
          title="Tap to flip your welcome token"
          subtitle="See what a new guest feels at the table. It takes 3 seconds and feels like unwrapping a gift."
        />

        <FadeUp delay={0.1} className="mt-10 flex flex-col items-center">
          <div className="relative w-full max-w-[360px] h-[250px] perspective-1000">
            {/* Lottie Confetti Burst Overlay */}
            {showLottieConfetti && !reduce && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-12 z-30"
              >
                <Lottie
                  animationData={tokenConfettiLottie}
                  loop={false}
                  autoplay
                />
              </div>
            )}

            <motion.button
              type="button"
              onClick={triggerFlip}
              aria-pressed={flipped}
              aria-label={
                flipped
                  ? `Token revealed: Token #${currentOutcome.tokenNum} equals ${currentOutcome.headline}. Click to try another token.`
                  : "Scratch or flip your token to reveal a surprise welcome discount"
              }
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{
                duration: reduce ? 0.15 : 0.6,
                ease: FRIENDLY_EASE,
              }}
              className="relative w-full h-full preserve-3d cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1A47AE] rounded-[24px]"
            >
              {/* Front of Token Card */}
              <div className="absolute inset-0 backface-hidden rounded-[24px] bg-gradient-to-br from-[#1A47AE] to-[#163A86] p-7 shadow-warm-hover border-2 border-[#F1EFDF]/60 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 rounded-full bg-[#F1EFDF] text-[#163A86] flex items-center justify-center shadow-sm mb-4">
                  <Ticket className="w-8 h-8" strokeWidth={2.2} aria-hidden="true" />
                </div>
                <span className="px-3 py-1 rounded-full bg-[#F1EFDF]/20 text-[#F1EFDF] text-xs font-bold uppercase tracking-wider">
                  Welcome Surprise
                </span>
                <h3 className="mt-3 font-heading font-bold text-2xl text-[#F1EFDF]">
                  Flip Your Lucky Token
                </h3>
                <p className="mt-2 text-sm font-medium text-[#F1EFDF]/90 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                  Tap card to reveal discount
                </p>
              </div>

              {/* Back of Token Card (Revealed) */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-[24px] bg-[#F8F7EE] border-2 border-[#1A47AE] p-7 shadow-warm-hover flex flex-col items-center justify-center text-center">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#8EA6E8]/30 text-[#12244A] text-xs font-bold uppercase tracking-wider">
                  <Gift className="w-4 h-4 text-[#163A86]" strokeWidth={2.2} aria-hidden="true" />
                  Token #{currentOutcome.tokenNum}
                </div>

                <p className="mt-4 font-heading font-bold text-4xl text-[#163A86]">
                  {currentOutcome.discountNum !== null
                    ? `${displayCount}% OFF`
                    : currentOutcome.headline}
                </p>

                <p className="mt-1.5 text-sm font-semibold text-[#12244A]">
                  Token #{currentOutcome.tokenNum} = {currentOutcome.headline}
                </p>
                <p className="mt-1 text-xs text-[#5969A4]">
                  {currentOutcome.sublabel}
                </p>

                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#163A86]">
                  <RotateCw className="w-3.5 h-3.5" strokeWidth={2.2} aria-hidden="true" />
                  Click to test another token
                </span>
              </div>
            </motion.button>
          </div>

          <p className="mt-6 text-center font-heading font-semibold text-base sm:text-lg text-[#12244A]">
            You set the discount for every token.
          </p>
          <p className="mt-1 text-center text-sm text-[#5969A4]">
            Want Token #7 to be 10% OFF and Token #10 to be a Free Cookie? You decide in seconds.
          </p>
        </FadeUp>
      </div>
    </section>
  );
}

"use client";

import React from "react";
import { motion, useReducedMotion, useInView } from "framer-motion";

export const FRIENDLY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface FadeUpProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}

export function FadeUp({
  children,
  delay = 0,
  className = "",
  y = 22,
}: FadeUpProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? { opacity: 0 } : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.55,
        delay,
        ease: FRIENDLY_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerGrid({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: reduce ? 0 : 0.1,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      variants={{
        hidden: reduce ? { opacity: 0 } : { opacity: 0, y: 20 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: FRIENDLY_EASE },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function CountUpNumber({
  target,
  suffix = "",
  prefix = "",
  durationMs = 1100,
}: {
  target: number;
  suffix?: string;
  prefix?: string;
  durationMs?: number;
}) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduce = useReducedMotion();
  const [value, setValue] = React.useState(0);

  React.useEffect(() => {
    if (!inView) return;
    if (reduce) {
      setValue(target);
      return;
    }
    let frameId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [inView, target, durationMs, reduce]);

  return (
    <span ref={ref}>
      {prefix}
      {value}
      {suffix}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  centered = true,
  light = false,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  centered?: boolean;
  light?: boolean;
}) {
  return (
    <FadeUp className={centered ? "text-center max-w-2xl mx-auto" : "max-w-2xl"}>
      {eyebrow && (
        <span
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold tracking-wide mb-4 ${
            light
              ? "bg-[#1A47AE]/20 text-[#BFCDF2]"
              : "bg-[#1A47AE]/15 text-[#163A86]"
          }`}
        >
          <span
            className="w-2 h-2 rounded-full bg-[#1A47AE]"
            aria-hidden="true"
          />
          {eyebrow}
        </span>
      )}
      <h2
        className={`font-heading font-bold text-[28px] md:text-[40px] leading-tight ${
          light ? "text-[#F1EFDF]" : "text-[#12244A]"
        }`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`mt-4 text-base md:text-[18px] leading-relaxed ${
            light ? "text-[#B3B6B5]" : "text-[#42506E]"
          }`}
        >
          {subtitle}
        </p>
      )}
    </FadeUp>
  );
}

"use client";

import React from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { X, Sparkles } from "lucide-react";
import { DemoLeadForm } from "./DemoLeadForm";
import { FRIENDLY_EASE } from "./MotionPrimitives";

interface DemoModalProps {
  open: boolean;
  source: string;
  onClose: () => void;
}

export function DemoModal({ open, source, onClose }: DemoModalProps) {
  const reduce = useReducedMotion();

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) {
      document.addEventListener("keydown", onKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="demo-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#12244A]/60 backdrop-blur-xs"
            aria-hidden="true"
          />

          {/* Modal Panel */}
          <motion.div
            initial={
              reduce ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 16 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.3, ease: FRIENDLY_EASE }}
            className="relative z-10 w-full max-w-lg rounded-[24px] bg-[#F8F7EE] border-2 border-[#D4D3C6] p-6 sm:p-8 shadow-phone max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1A47AE]/15 text-[#163A86] text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Free 15-Min Walkthrough
                </span>
                <h3
                  id="demo-modal-title"
                  className="mt-2 font-heading font-bold text-2xl text-[#12244A]"
                >
                  Book Your Free Demo
                </h3>
                <p className="text-sm text-[#42506E] mt-1">
                  See BrewBack in action with your cafe&apos;s own menu &amp; offers.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close demo form"
                className="w-11 h-11 rounded-full bg-[#E7E4D0] hover:bg-[#D4D3C6] text-[#12244A] flex items-center justify-center shrink-0 transition-colors"
              >
                <X className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
              </button>
            </div>

            <DemoLeadForm source={source} variant="light" />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

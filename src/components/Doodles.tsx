"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import dynamic from "next/dynamic";
import { coffeeSteamLottie } from "@/lib/lottie-animations";

const Lottie = dynamic(() => import("lottie-react"), { ssr: false });

interface DoodleProps {
  className?: string;
  delay?: number;
}

export function CoffeeCupDoodle({ className = "", delay = 0 }: DoodleProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none select-none opacity-20 ${className}`}
      animate={
        reduce
          ? undefined
          : { y: [0, -8, 0], rotate: [-2, 3, -2] }
      }
      transition={{ duration: 6, repeat: Infinity, delay, ease: "easeInOut" }}
    >
      <svg
        width="74"
        height="74"
        viewBox="0 0 80 80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M18 32H54V48C54 57.9411 45.9411 66 36 66C26.0589 66 18 57.9411 18 48V32Z"
          stroke="#1A47AE"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M54 36H60C63.866 36 67 39.134 67 43C67 46.866 63.866 50 60 50H54"
          stroke="#1A47AE"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M14 68H58"
          stroke="#1A47AE"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M28 22C26 18 30 14 28 10M37 22C35 18 39 14 37 10M46 22C44 18 48 14 46 10"
          stroke="#1A47AE"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </motion.div>
  );
}

export function CookieDoodle({ className = "", delay = 0.6 }: DoodleProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none select-none opacity-20 ${className}`}
      animate={
        reduce
          ? undefined
          : { y: [0, 7, 0], rotate: [3, -4, 3] }
      }
      transition={{ duration: 7, repeat: Infinity, delay, ease: "easeInOut" }}
    >
      <svg
        width="64"
        height="64"
        viewBox="0 0 72 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M57.5 31C53.2 30.8 49.8 27.4 49.5 23.1C45.3 22.7 42.1 19.3 42 15C38.2 13.7 33.9 13.6 29.8 14.9C17.8 18.8 11.2 31.7 15.1 43.7C19 55.7 31.9 62.3 43.9 58.4C55.9 54.5 62.5 41.6 58.6 29.6C58.4 30.1 58 30.6 57.5 31Z"
          stroke="#1A47AE"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="28" cy="30" r="2.2" fill="#1A47AE" />
        <circle cx="40" cy="34" r="2.2" fill="#1A47AE" />
        <circle cx="31" cy="44" r="2.5" fill="#1A47AE" />
        <circle cx="45" cy="45" r="2" fill="#1A47AE" />
      </svg>
    </motion.div>
  );
}

export function CakeDoodle({ className = "", delay = 1.2 }: DoodleProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none select-none opacity-20 ${className}`}
      animate={
        reduce
          ? undefined
          : { y: [0, -6, 0], rotate: [-3, 2, -3] }
      }
      transition={{ duration: 6.5, repeat: Infinity, delay, ease: "easeInOut" }}
    >
      <svg
        width="68"
        height="68"
        viewBox="0 0 72 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M14 54H58V35C58 32 55 29 51 29H21C17 29 14 32 14 35V54Z"
          stroke="#1A47AE"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M14 41C18 44 23 44 27 41C31 38 35 38 39 41C43 44 48 44 52 41C55 39 57 39 58 40"
          stroke="#1A47AE"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M36 29V19"
          stroke="#1A47AE"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M36 12C38.5 14.5 38.5 18 36 19C33.5 18 33.5 14.5 36 12Z"
          stroke="#1A47AE"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </motion.div>
  );
}

export function GiftDoodle({ className = "", delay = 0.4 }: DoodleProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      aria-hidden="true"
      className={`pointer-events-none select-none opacity-20 ${className}`}
      animate={
        reduce
          ? undefined
          : { y: [0, -7, 0], rotate: [2, -3, 2] }
      }
      transition={{ duration: 5.8, repeat: Infinity, delay, ease: "easeInOut" }}
    >
      <svg
        width="64"
        height="64"
        viewBox="0 0 72 72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="16"
          y="30"
          width="40"
          height="28"
          rx="4"
          stroke="#1A47AE"
          strokeWidth="2.5"
        />
        <rect
          x="13"
          y="22"
          width="46"
          height="8"
          rx="3"
          stroke="#1A47AE"
          strokeWidth="2.5"
        />
        <path d="M36 22V58" stroke="#1A47AE" strokeWidth="2.5" />
        <path
          d="M36 22C30 22 25 18 25 14.5C25 12 27.5 10.5 30 11.5C33 12.7 36 17.5 36 22Z"
          stroke="#1A47AE"
          strokeWidth="2.3"
        />
        <path
          d="M36 22C42 22 47 18 47 14.5C47 12 44.5 10.5 42 11.5C39 12.7 36 17.5 36 22Z"
          stroke="#1A47AE"
          strokeWidth="2.3"
        />
      </svg>
    </motion.div>
  );
}

export function SteamLottieDoodle({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none opacity-35 ${className}`}
    >
      <Lottie animationData={coffeeSteamLottie} loop autoplay />
    </div>
  );
}

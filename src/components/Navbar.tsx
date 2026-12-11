"use client";

import React from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useSupabaseUser } from "./useSupabaseUser";
import { Menu, X, Coffee, Sparkles, LogIn, LogOut, LayoutDashboard, UserPlus } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { FRIENDLY_EASE } from "./MotionPrimitives";

interface NavbarProps {
  onOpenDemo: (source: string) => void;
}

const navLinks = [
  { label: "How It Works", href: "#how-it-works" },
  { label: "Rewards", href: "#rewards" },
  { label: "Features", href: "#features" },
  { label: "For Owners", href: "#for-owners" },
];

export function Navbar({ onOpenDemo }: NavbarProps) {
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const reduce = useReducedMotion();
  const { user, status, signOut, displayName: firstName } = useSupabaseUser();

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleBookClick = (source: string) => {
    trackEvent("demo-click", { source });
    setMobileOpen(false);
    onOpenDemo(source);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-[#F1EFDF]/90 backdrop-blur-md border-b border-[#E7E4D0] shadow-warm"
          : "bg-[#F1EFDF]/95 border-b border-transparent"
      }`}
    >
      <nav
        aria-label="Primary navigation"
        className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between gap-4"
      >
        {/* Logo */}
        <motion.a
          href="#"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.45, ease: FRIENDLY_EASE }}
          className="inline-flex items-center gap-2.5 min-h-[44px] group"
          aria-label="BrewBack home"
        >
          <span className="w-10 h-10 rounded-full bg-[#1A47AE] text-[#F1EFDF] flex items-center justify-center shadow-sm group-hover:bg-[#163A86] transition-colors">
            <Coffee className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-heading font-bold text-xl text-[#12244A]">
              BrewBack
            </span>
            <span className="text-[11px] font-medium text-[#5969A4]">
              WhatsApp Guest Loop
            </span>
          </span>
        </motion.a>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-7">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-[15px] font-medium text-[#42506E] hover:text-[#163A86] transition-colors py-2"
            >
              {link.label}
            </a>
          ))}
        </div>

        {/* Desktop CTA + Mobile Menu Button */}
        <div className="flex items-center gap-2">
          {status === "authenticated" ? (
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-sm font-medium text-[#12244A] max-w-[120px] truncate" title={user?.email ?? undefined}>
                Hi, {firstName}
              </span>
              <Link
                href={
                  user?.email?.toLowerCase() === "perkoffres1612@gmail.com"
                    ? "/admin"
                    : user?.user_metadata?.role === "staff"
                    ? "/staff"
                    : user?.user_metadata?.restaurant_slug
                    ? `/restaurant/${user.user_metadata.restaurant_slug}`
                    : "/restaurant"
                }
                className="inline-flex items-center gap-1.5 rounded-pill bg-[#E7E4D0] hover:bg-[#D4D3C6] text-[#12244A] font-heading font-semibold text-sm px-4 min-h-[44px] transition-colors"
              >
                <LayoutDashboard className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1.5 rounded-pill border-2 border-[#D4D3C6] hover:border-[#1A47AE] text-[#12244A] font-heading font-semibold text-sm px-4 min-h-[44px] transition-colors"
              >
                <LogOut className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                Log out
              </button>
            </div>
          ) : status === "unauthenticated" ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 rounded-pill border-2 border-[#D4D3C6] hover:border-[#1A47AE] text-[#12244A] font-heading font-semibold text-sm px-4 min-h-[44px] transition-colors"
              >
                <LogIn className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-pill bg-[#E7E4D0] hover:bg-[#D4D3C6] text-[#12244A] font-heading font-semibold text-sm px-4 min-h-[44px] transition-colors"
              >
                <UserPlus className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                Register
              </Link>
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => handleBookClick("navbar")}
            className="hidden sm:inline-flex items-center gap-2 rounded-pill bg-[#1A47AE] hover:bg-[#163A86] text-[#F1EFDF] font-heading font-semibold text-sm px-5 min-h-[44px] shadow-orange-glow transition-all duration-300 hover:-translate-y-0.5 hover:scale-[1.03]"
          >
            <Sparkles className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
            Book a Free Demo
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-drawer"
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#E7E4D0] text-[#12244A] hover:bg-[#D4D3C6] transition-colors"
          >
            <Menu className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      </nav>

      {/* Mobile Slide-in Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-[#12244A]/45 backdrop-blur-xs md:hidden"
              aria-hidden="true"
            />
            <motion.div
              id="mobile-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation menu"
              initial={reduce ? { opacity: 0 } : { x: "100%" }}
              animate={reduce ? { opacity: 1 } : { x: 0 }}
              exit={reduce ? { opacity: 0 } : { x: "100%" }}
              transition={{ duration: 0.35, ease: FRIENDLY_EASE }}
              className="fixed top-0 right-0 bottom-0 z-50 w-[82%] max-w-xs bg-[#F1EFDF] border-l border-[#E7E4D0] shadow-2xl p-6 flex flex-col justify-between md:hidden"
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-[#E7E4D0]">
                  <span className="font-heading font-bold text-lg text-[#12244A]">
                    Menu
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close menu"
                    className="w-11 h-11 rounded-full bg-[#E7E4D0] text-[#12244A] flex items-center justify-center"
                  >
                    <X className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-6 flex flex-col gap-2">
                  {navLinks.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className="min-h-[44px] px-4 flex items-center rounded-2xl text-base font-medium text-[#12244A] hover:bg-[#E7E4D0] transition-colors"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-[#E7E4D0] space-y-3">
                {status === "authenticated" ? (
                  <>
                    <Link
                      href={
                        user?.email?.toLowerCase() === "perkoffres1612@gmail.com"
                          ? "/admin"
                          : user?.user_metadata?.role === "staff"
                          ? "/staff"
                          : user?.user_metadata?.restaurant_slug
                          ? `/restaurant/${user.user_metadata.restaurant_slug}`
                          : "/restaurant"
                      }
                      onClick={() => setMobileOpen(false)}
                      className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-pill bg-[#E7E4D0] text-[#12244A] font-heading font-semibold text-base"
                    >
                      <LayoutDashboard className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                      Open Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={signOut}
                      className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-pill border-2 border-[#D4D3C6] text-[#12244A] font-heading font-semibold text-base"
                    >
                      <LogOut className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                      Log out{firstName ? ` (${firstName})` : ""}
                    </button>
                  </>
                ) : status === "unauthenticated" ? (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-pill border-2 border-[#D4D3C6] text-[#12244A] font-heading font-semibold text-sm"
                    >
                      <LogIn className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                      Log in
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="min-h-[48px] inline-flex items-center justify-center gap-1.5 rounded-pill bg-[#E7E4D0] text-[#12244A] font-heading font-semibold text-sm"
                    >
                      <UserPlus className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
                      Register
                    </Link>
                  </div>
                ) : null}
                <button
                  type="button"
                  onClick={() => handleBookClick("mobile-menu")}
                  className="w-full min-h-[48px] rounded-pill bg-[#1A47AE] hover:bg-[#163A86] text-[#F1EFDF] font-heading font-semibold text-base shadow-orange-glow"
                >
                  Book a Free Demo
                </button>
                <p className="text-xs text-center text-[#5969A4]">
                  No app for guests. Runs automatically on WhatsApp.
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}

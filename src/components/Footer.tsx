"use client";

import React from "react";
import Link from "next/link";
import { Coffee, Mail, Phone, ShieldCheck } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#0B1733] text-[#F1EFDF] pt-14 pb-24 sm:pb-12 border-t border-[#F1EFDF]/10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-[#F1EFDF]/15">
          {/* Brand */}
          <div className="lg:col-span-5">
            <a href="#" className="inline-flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-full bg-[#1A47AE] text-[#F1EFDF] flex items-center justify-center">
                <Coffee className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
              </span>
              <span className="font-heading font-bold text-xl text-[#F1EFDF]">
                BrewBack
              </span>
            </a>
            <p className="mt-4 text-sm text-[#B3B6B5] max-w-sm leading-relaxed">
              Every guest scans once, and WhatsApp keeps bringing them back, along with
              their friends. Built for cafes, bakeries, and restaurants.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#12244A] border border-[#F1EFDF]/15 text-xs text-[#F1EFDF]">
              <ShieldCheck className="w-4 h-4 text-[#25D366] shrink-0" aria-hidden="true" />
              <span>Guests agree to receive WhatsApp messages.</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3">
            <h3 className="font-heading font-bold text-sm uppercase tracking-wider text-[#8EA6E8]">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#B3B6B5]">
              <li>
                <a href="#how-it-works" className="hover:text-[#8EA6E8] transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#token-demo" className="hover:text-[#8EA6E8] transition-colors">
                  Try Lucky Token
                </a>
              </li>
              <li>
                <a href="#rewards" className="hover:text-[#8EA6E8] transition-colors">
                  Rewards Ladder
                </a>
              </li>
              <li>
                <a href="#features" className="hover:text-[#8EA6E8] transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="#for-owners" className="hover:text-[#8EA6E8] transition-colors">
                  For Owners
                </a>
              </li>
            </ul>
          </div>

          {/* Contact & Social */}
          <div className="lg:col-span-4">
            <h3 className="font-heading font-bold text-sm uppercase tracking-wider text-[#8EA6E8]">
              Contact &amp; Social
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#B3B6B5]">
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#8EA6E8] shrink-0" aria-hidden="true" />
                <a
                  href="mailto:hello@brewback.example"
                  className="hover:text-[#8EA6E8] transition-colors"
                >
                  hello@brewback.example [PLACEHOLDER]
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#8EA6E8] shrink-0" aria-hidden="true" />
                <span>+1 (555) 019-9999 [PLACEHOLDER]</span>
              </li>
            </ul>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <Link
                href="/register"
                className="px-3 py-1.5 rounded-full bg-[#1A47AE] hover:bg-[#163A86] text-[#F1EFDF] font-semibold transition-colors"
              >
                Register Restaurant
              </Link>
              <Link
                href="/admin/login"
                className="px-3 py-1.5 rounded-full bg-[#12244A] hover:bg-[#1A47AE] text-[#F1EFDF] transition-colors"
              >
                Super Admin
              </Link>
              <Link
                href="/restaurant"
                className="px-3 py-1.5 rounded-full bg-[#12244A] hover:bg-[#1A47AE] text-[#F1EFDF] transition-colors"
              >
                Restaurant Portal
              </Link>
              <Link
                href="/staff"
                className="px-3 py-1.5 rounded-full bg-[#12244A] hover:bg-[#1A47AE] text-[#F1EFDF] transition-colors"
              >
                Staff Cashier POS
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Legal */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B3B6B5]">
          <p>© {new Date().getFullYear()} BrewBack [PLACEHOLDER]. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <a href="#privacy" className="hover:text-[#F1EFDF] underline-offset-4 hover:underline">
              Privacy Policy [PLACEHOLDER]
            </a>
            <a href="#terms" className="hover:text-[#F1EFDF] underline-offset-4 hover:underline">
              Terms of Service [PLACEHOLDER]
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

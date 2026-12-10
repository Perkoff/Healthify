"use client";

import React from "react";
import { useForm } from "react-hook-form";
import { CheckCircle2, MessageCircle, Send, Loader2 } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

export interface DemoFormValues {
  name: string;
  cafeName: string;
  phone: string;
  city: string;
}

interface DemoLeadFormProps {
  source?: string;
  variant?: "dark" | "light";
  onSuccess?: () => void;
}

const WHATSAPP_NUMBER_PLACEHOLDER = "15550199999"; // [PLACEHOLDER] Replace with business WhatsApp number

export function getWhatsAppDemoUrl(cafeName?: string): string {
  const text = cafeName
    ? `Hi! I'd like to book a free demo of BrewBack for ${cafeName}.`
    : "Hi! I run a cafe/restaurant and would like to book a free demo of BrewBack.";
  return `https://wa.me/${WHATSAPP_NUMBER_PLACEHOLDER}?text=${encodeURIComponent(text)}`;
}

export function DemoLeadForm({
  source = "footer-cta",
  variant = "dark",
  onSuccess,
}: DemoLeadFormProps) {
  const [submittedData, setSubmittedData] = React.useState<DemoFormValues | null>(null);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<DemoFormValues>({
    defaultValues: {
      name: "",
      cafeName: "",
      phone: "",
      city: "",
    },
  });

  const onSubmit = async (data: DemoFormValues) => {
    setSubmitError(null);
    try {
      const response = await fetch("/api/demo-lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, source }),
      });

      if (!response.ok) {
        throw new Error("Could not submit your request. Please try WhatsApp below.");
      }

      trackEvent("form-submit", {
        source,
        city: data.city,
      });

      setSubmittedData(data);
      reset();
      onSuccess?.();
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Something went wrong. You can also chat with us directly on WhatsApp."
      );
    }
  };

  const isDark = variant === "dark";
  const labelClass = isDark
    ? "block text-sm font-semibold text-[#F1EFDF] mb-1.5"
    : "block text-sm font-semibold text-[#12244A] mb-1.5";
  const inputClass = isDark
    ? "w-full min-h-[48px] rounded-2xl bg-[#F8F7EE] text-[#12244A] placeholder-[#6F7A9A] px-4 border-2 border-transparent focus:border-[#1A47AE] focus:outline-none text-base"
    : "w-full min-h-[48px] rounded-2xl bg-[#F1EFDF] text-[#12244A] placeholder-[#6F7A9A] px-4 border-2 border-[#D4D3C6] focus:border-[#1A47AE] focus:outline-none text-base";

  if (submittedData) {
    return (
      <div
        className={`rounded-[24px] p-6 sm:p-8 text-center ${
          isDark
            ? "bg-[#0B1733] border border-[#1A47AE]/50 text-[#F1EFDF]"
            : "bg-[#F1EFDF] border border-[#2EAD6B] text-[#12244A]"
        }`}
      >
        <div className="w-14 h-14 rounded-full bg-[#2EAD6B]/20 text-[#2EAD6B] flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-8 h-8" strokeWidth={2.2} aria-hidden="true" />
        </div>
        <h3
          className={`mt-4 font-heading font-bold text-2xl ${
            isDark ? "text-[#F1EFDF]" : "text-[#12244A]"
          }`}
        >
          Demo Request Received!
        </h3>
        <p className={`mt-2 text-sm sm:text-base ${isDark ? "text-[#B3B6B5]" : "text-[#42506E]"}`}>
          Thanks, <span className="font-semibold">{submittedData.name}</span>! We&apos;ll
          reach out on WhatsApp for{" "}
          <span className="font-semibold">{submittedData.cafeName}</span> shortly.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href={getWhatsAppDemoUrl(submittedData.cafeName)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("WhatsApp-click", { source: `${source}-success` })}
            className="inline-flex items-center justify-center gap-2 rounded-pill bg-[#25D366] hover:bg-[#1fb957] text-[#0B1733] font-heading font-bold text-sm px-6 min-h-[48px] transition-colors"
          >
            <MessageCircle className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
            Start WhatsApp Chat Now
          </a>
          <button
            type="button"
            onClick={() => setSubmittedData(null)}
            className={`text-sm font-semibold underline min-h-[44px] px-3 ${
              isDark ? "text-[#B3B6B5]" : "text-[#42506E]"
            }`}
          >
            Submit another cafe
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-4"
      aria-label="Book a Free Demo form"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`demo-name-${source}`} className={labelClass}>
            Your Name
          </label>
          <input
            id={`demo-name-${source}`}
            type="text"
            placeholder="e.g. Aarav Patel [PLACEHOLDER]"
            autoComplete="name"
            {...register("name", { required: "Please enter your name" })}
            className={inputClass}
          />
          {errors.name && (
            <p className="mt-1 text-xs font-semibold text-[#FFB4A2]">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`demo-cafe-${source}`} className={labelClass}>
            Cafe / Restaurant Name
          </label>
          <input
            id={`demo-cafe-${source}`}
            type="text"
            placeholder="e.g. Brew & Bite [PLACEHOLDER]"
            autoComplete="organization"
            {...register("cafeName", { required: "Please enter your cafe name" })}
            className={inputClass}
          />
          {errors.cafeName && (
            <p className="mt-1 text-xs font-semibold text-[#FFB4A2]">
              {errors.cafeName.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`demo-phone-${source}`} className={labelClass}>
            Phone / WhatsApp Number
          </label>
          <input
            id={`demo-phone-${source}`}
            type="tel"
            placeholder="+91 98XXX XXXXX [PLACEHOLDER]"
            autoComplete="tel"
            {...register("phone", {
              required: "Please enter your WhatsApp number",
              minLength: {
                value: 7,
                message: "Please enter a valid phone number",
              },
            })}
            className={inputClass}
          />
          {errors.phone && (
            <p className="mt-1 text-xs font-semibold text-[#FFB4A2]">
              {errors.phone.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`demo-city-${source}`} className={labelClass}>
            City
          </label>
          <input
            id={`demo-city-${source}`}
            type="text"
            placeholder="e.g. Bengaluru [PLACEHOLDER]"
            autoComplete="address-level2"
            {...register("city", { required: "Please enter your city" })}
            className={inputClass}
          />
          {errors.city && (
            <p className="mt-1 text-xs font-semibold text-[#FFB4A2]">
              {errors.city.message}
            </p>
          )}
        </div>
      </div>

      {submitError && (
        <p className="text-sm font-medium text-[#FFB4A2] bg-[#0B1733]/70 px-4 py-2.5 rounded-xl">
          {submitError}
        </p>
      )}

      <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <button
          type="submit"
          disabled={isSubmitting}
          className="cta-pulse-ring flex-1 inline-flex items-center justify-center gap-2 rounded-pill bg-[#1A47AE] hover:bg-[#163A86] disabled:opacity-70 text-[#F1EFDF] font-heading font-bold text-base px-7 min-h-[54px] shadow-orange-glow transition-all duration-300 hover:-translate-y-0.5"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              Sending...
            </>
          ) : (
            <>
              <Send className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
              Book a Free Demo
            </>
          )}
        </button>

        <a
          href={getWhatsAppDemoUrl()}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackEvent("WhatsApp-click", { source: `${source}-whatsapp` })}
          className="inline-flex items-center justify-center gap-2 rounded-pill bg-[#25D366] hover:bg-[#20bd5a] text-[#0B1733] font-heading font-bold text-sm px-6 min-h-[54px] transition-colors"
        >
          <MessageCircle className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
          WhatsApp Us
        </a>
      </div>

      <p className={`text-xs text-center sm:text-left ${isDark ? "text-[#B3B6B5]" : "text-[#5969A4]"}`}>
        15-minute live walkthrough. No spam, no technical setup needed from your side.
      </p>
    </form>
  );
}

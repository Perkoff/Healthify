"use client";

import React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Coffee, Loader2, Eye, EyeOff, MailCheck, Store, UserCheck } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import type { SubscriptionPlan, UserRole } from "@/lib/perkoff-types";

type Mode = "login" | "signup";
type PortalType = "default" | "super_admin" | "restaurant_admin" | "staff";

const DEFAULT_ERROR = "Something went wrong. Please try again.";

function friendlyError(message: string) {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Incorrect email or password.";
  if (m.includes("email not confirmed"))
    return "Please confirm your email first. Check your inbox for the link.";
  if (m.includes("already registered")) return "An account with this email already exists.";
  if (m.includes("password should be")) return "Password must be at least 8 characters.";
  if (m.includes("rate limit")) return "Too many attempts. Please wait a minute and try again.";
  if (m.includes("provider is not enabled"))
    return "Google sign-in isn't switched on yet. Use email and password for now.";
  return message || DEFAULT_ERROR;
}

function safeNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : null;
}

function slugifyLocal(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.28a12 12 0 0 0 0 10.78l4.01-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.98 11.98 0 0 0 12 0 12 12 0 0 0 1.28 6.61l4.01 3.1C6.23 6.88 8.88 4.77 12 4.77z"
      />
    </svg>
  );
}

const inputClass =
  "w-full min-h-[48px] rounded-2xl bg-[#F8F7EE] text-[#12244A] placeholder-[#6F7A9A] px-4 border-2 border-[#D4D3C6] focus:border-[#1A47AE] focus:outline-none transition-colors";

const PORTAL_META: Record<
  PortalType,
  { badge: string; loginTitle: string; loginSub: string; defaultDest: string }
> = {
  default: {
    badge: "Perkoff Platform",
    loginTitle: "Welcome back",
    loginSub: "Log in to manage your restaurant loyalty & WhatsApp loop.",
    defaultDest: "/restaurant",
  },
  super_admin: {
    badge: "Super Admin Portal",
    loginTitle: "Perkoff Super Admin",
    loginSub: "Manage all restaurants, subscriptions, templates, and platform analytics.",
    defaultDest: "/admin",
  },
  restaurant_admin: {
    badge: "Restaurant Portal",
    loginTitle: "Restaurant Admin Login",
    loginSub: "Manage your customers, coupons, QR codes, and WhatsApp campaigns.",
    defaultDest: "/restaurant",
  },
  staff: {
    badge: "Staff & Cashier Portal",
    loginTitle: "Cashier & Staff Login",
    loginSub: "Verify guest coupons, record orders, and redeem rewards at the counter.",
    defaultDest: "/staff",
  },
};

export function AuthForm({
  mode,
  portal = "default",
}: {
  mode: Mode;
  portal?: PortalType;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const nextParam = safeNext(params.get("next"));
  const urlError = params.get("error");
  const supabase = React.useMemo(() => createClient(), []);

  const isSignup = mode === "signup";
  const portalMeta = PORTAL_META[portal];

  const [role, setRole] = React.useState<UserRole>(
    portal === "super_admin"
      ? "super_admin"
      : portal === "staff"
      ? "staff"
      : "restaurant_admin"
  );
  const [name, setName] = React.useState("");
  const [restaurantName, setRestaurantName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [city, setCity] = React.useState("");
  const [plan, setPlan] = React.useState<SubscriptionPlan>("growth");
  const [staffRestaurantSlug, setStaffRestaurantSlug] = React.useState("");

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState<"google" | "password" | "reset" | null>(null);
  const [error, setError] = React.useState<string | null>(
    urlError === "unauthorized"
      ? "Access denied. Only perkoffres1612@gmail.com is authorized as Super Admin."
      : urlError
      ? "Sign-in didn't complete. Please try again."
      : null
  );
  const [infoMsg, setInfoMsg] = React.useState<string | null>(null);
  const [checkEmail, setCheckEmail] = React.useState(false);
  const [googleEnabled, setGoogleEnabled] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    fetch(`${url}/auth/v1/settings`, { headers: { apikey: key ?? "" } })
      .then((r) => r.json())
      .then((s) => setGoogleEnabled(Boolean(s?.external?.google)))
      .catch(() => setGoogleEnabled(false));
  }, []);

  const resolveDestination = (userRole?: string, userSlug?: string) => {
    if (nextParam) return nextParam;
    if (portal === "super_admin" || userRole === "super_admin") return "/admin";
    if (portal === "staff" || userRole === "staff") {
      return userSlug ? `/staff?restaurant=${encodeURIComponent(userSlug)}` : "/staff";
    }
    if (userSlug) return `/restaurant/${userSlug}`;
    return portalMeta.defaultDest;
  };

  const callbackUrl = () => {
    const dest = resolveDestination();
    return `${window.location.origin}/auth/callback?next=${encodeURIComponent(dest)}`;
  };

  const handleGoogle = async () => {
    setError(null);
    setInfoMsg(null);
    if (googleEnabled === false) {
      setError(
        "Google sign-in isn't switched on yet. Please use email and password for now."
      );
      return;
    }
    setLoading("google");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl() },
    });
    if (error) {
      setError(friendlyError(error.message));
      setLoading(null);
    }
  };

  const handleForgotPassword = async () => {
    setError(null);
    setInfoMsg(null);
    if (!email.trim()) {
      setError("Enter your email address above first so we can send a reset link.");
      return;
    }
    setLoading("reset");
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/login`,
    });
    setLoading(null);
    if (error) {
      setError(friendlyError(error.message));
    } else {
      setInfoMsg(`Password reset instructions sent to ${email.trim()}.`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);

    if (isSignup && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (isSignup && role === "restaurant_admin" && !restaurantName.trim()) {
      setError("Please enter your restaurant or cafe name.");
      return;
    }

    setLoading("password");
    try {
      if (isSignup) {
        let provisionedSlug =
          role === "staff" ? staffRestaurantSlug.trim() : slugifyLocal(restaurantName);

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: name.trim(),
              role,
              restaurant_name: restaurantName.trim() || undefined,
              restaurant_slug: provisionedSlug || undefined,
              phone: phone.trim() || undefined,
              city: city.trim() || undefined,
              subscription_plan: plan,
            },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
              resolveDestination(role, provisionedSlug)
            )}`,
          },
        });

        if (error) {
          setError(friendlyError(error.message));
          return;
        }
        if (data.user && data.user.identities?.length === 0) {
          setError("An account with this email already exists.");
          return;
        }
        if (!data.session) {
          // Email confirmation required; tenant provisions automatically upon verified login
          setCheckEmail(true);
          return;
        }

        // Session active immediately: provision isolated restaurant tenant now
        if (role === "restaurant_admin") {
          const res = await fetch("/api/restaurants", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: restaurantName.trim(),
              ownerName: name.trim(),
              ownerEmail: email.trim(),
              phone: phone.trim(),
              city: city.trim(),
              subscriptionPlan: plan,
            }),
          });
          if (res.ok) {
            const payload = await res.json();
            if (payload?.tenant?.slug) {
              provisionedSlug = payload.tenant.slug;
            }
          }
        }

        const dest = resolveDestination(role, provisionedSlug);
        router.push(dest);
        router.refresh();
        return;
      }

      // Login Mode
      if (portal === "super_admin") {
        const res = await fetch("/api/admin/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        });
        const adminData = await res.json();
        if (!res.ok) {
          setError(adminData.error || "Super Admin sign-in failed.");
          return;
        }
        // Best-effort sync with Supabase Auth if email is confirmed
        await supabase.auth
          .signInWithPassword({ email: email.trim(), password })
          .catch(() => {});
        router.push("/admin");
        router.refresh();
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setError(friendlyError(error.message));
        return;
      }

      const meta = data.user?.user_metadata || {};
      const dest = resolveDestination(
        meta.role as string | undefined,
        meta.restaurant_slug as string | undefined
      );
      router.push(dest);
      router.refresh();
    } catch {
      setError(DEFAULT_ERROR);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1EFDF] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg">
        <Link
          href="/"
          className="mx-auto mb-6 flex w-fit items-center gap-2.5 min-h-[44px]"
          aria-label="Perkoff home"
        >
          <span className="w-10 h-10 rounded-full bg-[#1A47AE] text-[#F1EFDF] flex items-center justify-center shadow-sm">
            <Coffee className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-heading font-bold text-xl text-[#12244A]">
              Perkoff
            </span>
            <span className="text-[11px] font-medium text-[#5969A4]">
              Restaurant Loyalty SaaS
            </span>
          </span>
        </Link>

        <div className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] shadow-warm p-6 sm:p-8">
          {checkEmail ? (
            <div className="text-center py-4" role="status">
              <span className="mx-auto w-14 h-14 rounded-full bg-[#1A47AE]/10 text-[#1A47AE] flex items-center justify-center">
                <MailCheck className="w-7 h-7" aria-hidden="true" />
              </span>
              <h1 className="mt-4 font-heading font-bold text-2xl text-[#12244A]">
                Check your email
              </h1>
              <p className="mt-2 text-sm sm:text-base text-[#42506E]">
                We sent a confirmation link to{" "}
                <strong className="text-[#12244A]">{email}</strong>. Click it to
                activate your account and open your portal.
              </p>
              <Link
                href="/login"
                className="mt-6 inline-flex font-semibold text-[#1A47AE] hover:text-[#163A86] hover:underline underline-offset-2"
              >
                Back to log in
              </Link>
            </div>
          ) : (
            <>
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E7E4D0] text-[#12244A] text-xs font-bold mb-3">
                {portalMeta.badge}
              </span>

              <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#12244A]">
                {isSignup ? "Register your account" : portalMeta.loginTitle}
              </h1>
              <p className="mt-1.5 text-sm sm:text-base text-[#42506E]">
                {isSignup
                  ? "Onboard your restaurant or staff workspace in under a minute."
                  : portalMeta.loginSub}
              </p>

              {/* Role Picker in Register Mode (Super Admin cannot self-register) */}
              {isSignup && (
                <div className="mt-5">
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#42506E] mb-2">
                    Account Type
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: "restaurant_admin", label: "Restaurant Owner", icon: Store },
                      { id: "staff", label: "Staff / Cashier", icon: UserCheck },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      const active = role === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setRole(opt.id as UserRole)}
                          className={`min-h-[44px] rounded-2xl px-3 py-2 border-2 text-xs font-heading font-semibold flex items-center justify-center gap-2 transition-all ${
                            active
                              ? "bg-[#1A47AE] border-[#1A47AE] text-[#F1EFDF]"
                              : "bg-[#F1EFDF] border-[#D4D3C6] text-[#12244A] hover:border-[#1A47AE]"
                          }`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogle}
                disabled={loading !== null}
                className="mt-5 w-full min-h-[48px] inline-flex items-center justify-center gap-3 rounded-pill bg-[#F1EFDF] border-2 border-[#D4D3C6] hover:border-[#1A47AE] text-[#12244A] font-heading font-semibold text-sm sm:text-base transition-colors disabled:opacity-60"
              >
                {loading === "google" ? (
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                ) : (
                  <GoogleIcon />
                )}
                Continue with Google
              </button>

              <div className="my-5 flex items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 bg-[#D4D3C6]" />
                <span className="text-xs font-semibold uppercase tracking-wider text-[#5969A4]">
                  or
                </span>
                <span className="h-px flex-1 bg-[#D4D3C6]" />
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {isSignup && (
                  <>
                    <div>
                      <label
                        htmlFor="name"
                        className="block text-sm font-semibold text-[#12244A] mb-1.5"
                      >
                        Full name
                      </label>
                      <input
                        id="name"
                        type="text"
                        autoComplete="name"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className={inputClass}
                        placeholder="Aarav Sharma"
                      />
                    </div>

                    {role === "restaurant_admin" && (
                      <>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label
                              htmlFor="restaurantName"
                              className="block text-sm font-semibold text-[#12244A] mb-1.5"
                            >
                              Restaurant / Cafe Name
                            </label>
                            <input
                              id="restaurantName"
                              type="text"
                              required
                              value={restaurantName}
                              onChange={(e) => setRestaurantName(e.target.value)}
                              className={inputClass}
                              placeholder="Cafe Aroma"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="city"
                              className="block text-sm font-semibold text-[#12244A] mb-1.5"
                            >
                              City
                            </label>
                            <input
                              id="city"
                              type="text"
                              value={city}
                              onChange={(e) => setCity(e.target.value)}
                              className={inputClass}
                              placeholder="Bengaluru"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label
                              htmlFor="phone"
                              className="block text-sm font-semibold text-[#12244A] mb-1.5"
                            >
                              WhatsApp Business Phone
                            </label>
                            <input
                              id="phone"
                              type="tel"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              className={inputClass}
                              placeholder="+91 98765 00100"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="plan"
                              className="block text-sm font-semibold text-[#12244A] mb-1.5"
                            >
                              Subscription Plan
                            </label>
                            <select
                              id="plan"
                              value={plan}
                              onChange={(e) => setPlan(e.target.value as SubscriptionPlan)}
                              className={inputClass}
                            >
                              <option value="starter">Starter (500 guests)</option>
                              <option value="growth">Growth (2,000 guests)</option>
                              <option value="business">Business (5,000 guests)</option>
                              <option value="enterprise">Enterprise (Custom)</option>
                            </select>
                          </div>
                        </div>
                      </>
                    )}

                    {role === "staff" && (
                      <div>
                        <label
                          htmlFor="staffSlug"
                          className="block text-sm font-semibold text-[#12244A] mb-1.5"
                        >
                          Restaurant Slug / Code
                        </label>
                        <input
                          id="staffSlug"
                          type="text"
                          value={staffRestaurantSlug}
                          onChange={(e) => setStaffRestaurantSlug(e.target.value)}
                          className={inputClass}
                          placeholder="your-restaurant-slug"
                        />
                      </div>
                    )}
                  </>
                )}

                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-semibold text-[#12244A] mb-1.5"
                  >
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    placeholder="you@restaurant.com"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label
                      htmlFor="password"
                      className="block text-sm font-semibold text-[#12244A]"
                    >
                      Password
                    </label>
                    {!isSignup && (
                      <button
                        type="button"
                        onClick={handleForgotPassword}
                        disabled={loading !== null}
                        className="text-xs font-semibold text-[#1A47AE] hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete={isSignup ? "new-password" : "current-password"}
                      required
                      minLength={isSignup ? 8 : undefined}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`${inputClass} pr-12`}
                      placeholder={isSignup ? "At least 8 characters" : "Your password"}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full text-[#5969A4] hover:text-[#12244A]"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" aria-hidden="true" />
                      ) : (
                        <Eye className="w-5 h-5" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="text-sm font-medium text-[#C94A38] bg-[#C94A38]/10 px-4 py-2.5 rounded-xl"
                  >
                    {error}
                  </p>
                )}

                {infoMsg && (
                  <p
                    role="status"
                    className="text-sm font-medium text-[#196E42] bg-[#2EAD6B]/15 px-4 py-2.5 rounded-xl"
                  >
                    {infoMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={
                    loading !== null || !email || !password || (isSignup && !name)
                  }
                  className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-pill bg-[#1A47AE] hover:bg-[#163A86] text-[#F1EFDF] font-heading font-bold text-base shadow-orange-glow transition-colors disabled:opacity-60"
                >
                  {loading === "password" && (
                    <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                  )}
                  {isSignup ? "Create Account & Launch Portal" : "Login to Dashboard"}
                </button>
              </form>

              <p className="mt-5 text-sm text-center text-[#42506E]">
                {isSignup ? "Already have an account? " : "New to Perkoff? "}
                <Link
                  href={`${isSignup ? "/login" : "/register"}${
                    nextParam ? `?next=${encodeURIComponent(nextParam)}` : ""
                  }`}
                  className="font-semibold text-[#1A47AE] hover:text-[#163A86] underline-offset-2 hover:underline"
                >
                  {isSignup ? "Log in" : "Register your restaurant"}
                </Link>
              </p>

              {/* Dedicated Portal Login Switcher */}
              <div className="mt-5 pt-4 border-t border-[#D4D3C6] flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-semibold text-[#42506E]">
                <Link href="/admin/login" className="hover:text-[#1A47AE]">
                  Super Admin Login
                </Link>
                <span aria-hidden="true">•</span>
                <Link href="/restaurant/login" className="hover:text-[#1A47AE]">
                  Restaurant Login
                </Link>
                <span aria-hidden="true">•</span>
                <Link href="/staff/login" className="hover:text-[#1A47AE]">
                  Staff Login
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

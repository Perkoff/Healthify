"use client";

import React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Coffee, Loader2, Eye, EyeOff, MailCheck } from "lucide-react";
import { createClient } from "@/utils/supabase/client";

type Mode = "login" | "signup";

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

/** Only allow same-site relative paths as post-login destinations. */
function safeNext(value: string | null) {
  return value && value.startsWith("/") && !value.startsWith("//") ? value : "/";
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

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const urlError = params.get("error");
  const supabase = React.useMemo(() => createClient(), []);

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState<"google" | "password" | null>(null);
  const [error, setError] = React.useState<string | null>(
    urlError ? "Sign-in didn't complete. Please try again." : null
  );
  const [checkEmail, setCheckEmail] = React.useState(false);
  const [googleEnabled, setGoogleEnabled] = React.useState<boolean | null>(null);

  // Show the Google button only when Google is switched on in Supabase.
  React.useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    fetch(`${url}/auth/v1/settings`, { headers: { apikey: key ?? "" } })
      .then((r) => r.json())
      .then((s) => setGoogleEnabled(Boolean(s?.external?.google)))
      .catch(() => setGoogleEnabled(false));
  }, []);

  const isSignup = mode === "signup";

  const callbackUrl = () =>
    `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;

  const handleGoogle = async () => {
    setError(null);
    setLoading("google");
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: callbackUrl() },
    });
    if (error) {
      setError(friendlyError(error.message));
      setLoading(null);
    }
    // On success the browser is redirected to Google.
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (isSignup && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading("password");
    try {
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo: callbackUrl(),
          },
        });
        if (error) {
          setError(friendlyError(error.message));
          return;
        }
        // Supabase hides existing accounts by returning a user with no identities.
        if (data.user && data.user.identities?.length === 0) {
          setError("An account with this email already exists.");
          return;
        }
        if (!data.session) {
          // Email confirmation is on: the user must click the link we just sent.
          setCheckEmail(true);
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setError(friendlyError(error.message));
          return;
        }
      }
      router.push(next);
      router.refresh();
    } catch {
      setError(DEFAULT_ERROR);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F1EFDF] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="mx-auto mb-8 flex w-fit items-center gap-2.5 min-h-[44px]"
          aria-label="BrewBack home"
        >
          <span className="w-10 h-10 rounded-full bg-[#1A47AE] text-[#F1EFDF] flex items-center justify-center shadow-sm">
            <Coffee className="w-5 h-5" strokeWidth={2.2} aria-hidden="true" />
          </span>
          <span className="font-heading font-bold text-xl text-[#12244A]">BrewBack</span>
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
                We sent a confirmation link to <strong className="text-[#12244A]">{email}</strong>.
                Click it to activate your account and you&apos;ll be logged in.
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
              <h1 className="font-heading font-bold text-2xl sm:text-3xl text-[#12244A]">
                {isSignup ? "Create your account" : "Welcome back"}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-[#42506E]">
                {isSignup
                  ? "Start bringing your guests back on WhatsApp."
                  : "Log in to manage your cafe's WhatsApp loop."}
              </p>

              {googleEnabled !== false && (
              <>
              <button
                type="button"
                onClick={handleGoogle}
                disabled={loading !== null || googleEnabled === null}
                className="mt-6 w-full min-h-[50px] inline-flex items-center justify-center gap-3 rounded-pill bg-white border-2 border-[#D4D3C6] hover:border-[#1A47AE] text-[#12244A] font-heading font-semibold text-base transition-colors disabled:opacity-60"
              >
                {loading === "google" ? (
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                ) : (
                  <GoogleIcon />
                )}
                Continue with Google
              </button>

              <div className="my-6 flex items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 bg-[#D4D3C6]" />
                <span className="text-xs font-semibold uppercase tracking-wider text-[#5969A4]">
                  or
                </span>
                <span className="h-px flex-1 bg-[#D4D3C6]" />
              </div>
              </>
              )}

              <form
                onSubmit={handleSubmit}
                className={`space-y-4 ${googleEnabled === false ? "mt-6" : ""}`}
                noValidate
              >
                {isSignup && (
                  <div>
                    <label htmlFor="name" className="block text-sm font-semibold text-[#12244A] mb-1.5">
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
                      placeholder="Your name"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-[#12244A] mb-1.5">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    placeholder="you@cafe.com"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-semibold text-[#12244A] mb-1.5">
                    Password
                  </label>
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
                  <p role="alert" className="text-sm font-medium text-[#C94A38] bg-[#C94A38]/10 px-4 py-2.5 rounded-xl">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading !== null || !email || !password || (isSignup && !name)}
                  className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-pill bg-[#1A47AE] hover:bg-[#163A86] text-[#F1EFDF] font-heading font-bold text-base shadow-orange-glow transition-colors disabled:opacity-60"
                >
                  {loading === "password" && (
                    <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                  )}
                  {isSignup ? "Create account" : "Log in"}
                </button>
              </form>

              <p className="mt-6 text-sm text-center text-[#42506E]">
                {isSignup ? "Already have an account? " : "New to BrewBack? "}
                <Link
                  href={`${isSignup ? "/login" : "/signup"}${
                    next !== "/" ? `?next=${encodeURIComponent(next)}` : ""
                  }`}
                  className="font-semibold text-[#1A47AE] hover:text-[#163A86] underline-offset-2 hover:underline"
                >
                  {isSignup ? "Log in" : "Create an account"}
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

import crypto from "crypto";
import { cookies } from "next/headers";
import { createClient as createSupabaseServerClient } from "@/utils/supabase/server";

export const SUPER_ADMIN_EMAIL = (
  process.env.SUPER_ADMIN_EMAIL || "perkoffres1612@gmail.com"
)
  .trim()
  .toLowerCase();

export const SUPER_ADMIN_COOKIE = "perkoff_super_admin";

// Brute-force login rate limiter: max 5 failed attempts per 15 minutes per IP
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;
const failedLoginMap = new Map<string, { count: number; resetAt: number }>();

export function checkAdminLoginRateLimit(clientKey: string): {
  allowed: boolean;
  retryAfterSec?: number;
} {
  const entry = failedLoginMap.get(clientKey);
  if (!entry) return { allowed: true };
  if (Date.now() > entry.resetAt) {
    failedLoginMap.delete(clientKey);
    return { allowed: true };
  }
  if (entry.count >= MAX_FAILED_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.resetAt - Date.now()) / 1000),
    };
  }
  return { allowed: true };
}

export function recordFailedAdminLogin(clientKey: string): void {
  const now = Date.now();
  const entry = failedLoginMap.get(clientKey);
  if (!entry || now > entry.resetAt) {
    failedLoginMap.set(clientKey, { count: 1, resetAt: now + LOCKOUT_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

export function clearFailedAdminLogin(clientKey: string): void {
  failedLoginMap.delete(clientKey);
}

function getSigningSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) {
    throw new Error("NEXTAUTH_SECRET must be configured for Super Admin session signing.");
  }
  return secret;
}

export function verifySuperAdminCredentials(
  email: string,
  password: string
): boolean {
  if (email.trim().toLowerCase() !== SUPER_ADMIN_EMAIL) {
    return false;
  }

  const storedHash = process.env.SUPER_ADMIN_PASSWORD_HASH;
  if (!storedHash || !storedHash.includes(":")) {
    return false;
  }

  const [salt, expectedHex] = storedHash.split(":");
  if (!salt || !expectedHex) return false;

  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;

  return crypto.timingSafeEqual(derived, expected);
}

export function createSuperAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      email: SUPER_ADMIN_EMAIL,
      role: "super_admin",
      exp: Date.now() + 7 * 24 * 3600 * 1000,
    })
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("base64url");

  return `${payload}.${sig}`;
}

export function verifySuperAdminToken(token: string | undefined): boolean {
  if (!token || !token.includes(".")) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;

  let expectedSig = "";
  try {
    expectedSig = crypto
      .createHmac("sha256", getSigningSecret())
      .update(payload)
      .digest("base64url");
  } catch {
    return false;
  }

  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf-8")
    ) as { email?: string; role?: string; exp?: number };
    return (
      parsed.role === "super_admin" &&
      parsed.email?.toLowerCase() === SUPER_ADMIN_EMAIL &&
      typeof parsed.exp === "number" &&
      parsed.exp > Date.now()
    );
  } catch {
    return false;
  }
}

export async function isSuperAdminSession(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SUPER_ADMIN_COOKIE)?.value;
  if (verifySuperAdminToken(token)) {
    return true;
  }

  try {
    const supabase = createSupabaseServerClient(cookieStore);
    const { data } = await supabase.auth.getUser();
    if (data.user?.email?.toLowerCase() === SUPER_ADMIN_EMAIL) {
      return true;
    }
  } catch {
    // ignore
  }

  return false;
}

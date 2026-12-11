import { NextRequest, NextResponse } from "next/server";
import {
  checkAdminLoginRateLimit,
  clearFailedAdminLogin,
  createSuperAdminToken,
  isSuperAdminSession,
  recordFailedAdminLogin,
  SUPER_ADMIN_COOKIE,
  SUPER_ADMIN_EMAIL,
  verifySuperAdminCredentials,
} from "@/lib/super-admin-auth";

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local"
  );
}

export async function GET() {
  const authenticated = await isSuperAdminSession();
  return NextResponse.json({
    authenticated,
    email: authenticated ? SUPER_ADMIN_EMAIL : null,
  });
}

export async function POST(req: NextRequest) {
  const ip = getClientIp(req);
  const rate = checkAdminLoginRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many failed login attempts. Try again in ${rate.retryAfterSec}s.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const password = String(body?.password || "");

    if (email !== SUPER_ADMIN_EMAIL) {
      recordFailedAdminLogin(ip);
      return NextResponse.json(
        {
          error: `Access denied. Only ${SUPER_ADMIN_EMAIL} is authorized as Super Admin.`,
        },
        { status: 403 }
      );
    }

    if (!verifySuperAdminCredentials(email, password)) {
      recordFailedAdminLogin(ip);
      return NextResponse.json(
        { error: "Incorrect Super Admin password." },
        { status: 401 }
      );
    }

    clearFailedAdminLogin(ip);
    const token = createSuperAdminToken();
    const isHttps =
      req.nextUrl.protocol === "https:" ||
      req.headers.get("x-forwarded-proto") === "https";
    const res = NextResponse.json({ ok: true, email: SUPER_ADMIN_EMAIL });
    res.cookies.set(SUPER_ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 7 * 24 * 3600,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Invalid Super Admin login payload." },
      { status: 400 }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SUPER_ADMIN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}

import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { SUPER_ADMIN_EMAIL } from "@/lib/super-admin-auth";

/**
 * Supabase sends users here after Google sign-in and after they click the
 * email-confirmation link. We swap the one-time code for a session cookie.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const nextParam = searchParams.get("next");
  const next =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/";

  if (code) {
    const supabase = createClient(await cookies());
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      if (
        next.startsWith("/admin") &&
        data.user?.email?.toLowerCase() !== SUPER_ADMIN_EMAIL
      ) {
        return NextResponse.redirect(`${origin}/admin/login?error=unauthorized`);
      }
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth`);
}

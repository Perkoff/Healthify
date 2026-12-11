import { cookies } from "next/headers";
import { createClient as createSupabaseServerClient } from "@/utils/supabase/server";
import { isSuperAdminSession, SUPER_ADMIN_EMAIL } from "./super-admin-auth";
import { createTenantAccount, loadDb } from "./perkoff-store";
import type { SubscriptionPlan, Tenant, UserRole } from "./perkoff-types";

export interface AuthenticatedActor {
  isSuperAdmin: boolean;
  email: string;
  displayName: string;
  role: UserRole;
  restaurantSlug?: string;
  metadata?: Record<string, unknown>;
}

export async function getAuthenticatedActor(): Promise<AuthenticatedActor | null> {
  const isSuper = await isSuperAdminSession();
  if (isSuper) {
    return {
      isSuperAdmin: true,
      email: SUPER_ADMIN_EMAIL,
      displayName: "Perkoff Super Admin",
      role: "super_admin",
    };
  }

  try {
    const cookieStore = await cookies();
    const supabase = createSupabaseServerClient(cookieStore);
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user || !data.user.email) {
      return null;
    }

    const email = data.user.email.trim().toLowerCase();
    const meta = (data.user.user_metadata || {}) as Record<string, unknown>;
    const rawRole = meta.role as string | undefined;
    const role: UserRole = rawRole === "staff" ? "staff" : "restaurant_admin";

    return {
      isSuperAdmin: false,
      email,
      displayName:
        (meta.full_name as string | undefined) ||
        (meta.name as string | undefined) ||
        email.split("@")[0],
      role,
      restaurantSlug: meta.restaurant_slug as string | undefined,
      metadata: meta,
    };
  } catch {
    return null;
  }
}

export function canAccessTenant(
  actor: AuthenticatedActor,
  tenant: Tenant
): boolean {
  if (actor.isSuperAdmin) return true;
  if (tenant.ownerEmail.toLowerCase() === actor.email.toLowerCase()) return true;
  if (actor.role === "staff" && actor.restaurantSlug === tenant.slug) return true;
  if (actor.restaurantSlug === tenant.slug && tenant.ownerEmail.toLowerCase() === actor.email.toLowerCase()) {
    return true;
  }
  return false;
}

export async function requireSuperAdmin(): Promise<
  | { ok: true; actor: AuthenticatedActor }
  | { ok: false; status: 401 | 403; error: string }
> {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return { ok: false, status: 401, error: "Authentication required." };
  }
  if (!actor.isSuperAdmin) {
    return {
      ok: false,
      status: 403,
      error: "Forbidden: Super Admin access required.",
    };
  }
  return { ok: true, actor };
}

export async function requireTenantAccess(
  slugOrId: string
): Promise<
  | { ok: true; actor: AuthenticatedActor; tenant: Tenant }
  | { ok: false; status: 401 | 403 | 404; error: string }
> {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return { ok: false, status: 401, error: "Authentication required." };
  }

  const db = loadDb();
  const tenant = db.tenants.find(
    (t) => t.slug === slugOrId || t.id === slugOrId
  );
  if (!tenant) {
    return { ok: false, status: 404, error: "Restaurant not found." };
  }

  if (!canAccessTenant(actor, tenant)) {
    return {
      ok: false,
      status: 403,
      error: "Forbidden: you do not have permission to access this restaurant.",
    };
  }

  return { ok: true, actor, tenant };
}

export function ensureActorRestaurantProvisioned(actor: AuthenticatedActor): Tenant | null {
  if (actor.isSuperAdmin || actor.role !== "restaurant_admin") return null;
  const db = loadDb();
  const existing = db.tenants.find(
    (t) => t.ownerEmail.toLowerCase() === actor.email.toLowerCase()
  );
  if (existing) return existing;

  const restaurantName = actor.metadata?.restaurant_name as string | undefined;
  if (!restaurantName || !restaurantName.trim()) return null;

  const result = createTenantAccount({
    name: restaurantName.trim(),
    ownerName: actor.displayName,
    ownerEmail: actor.email,
    phone: (actor.metadata?.phone as string | undefined) || "",
    city: (actor.metadata?.city as string | undefined) || "",
    subscriptionPlan:
      (actor.metadata?.subscription_plan as SubscriptionPlan | undefined) || "growth",
    actorEmail: actor.email,
  });
  return result.tenant;
}

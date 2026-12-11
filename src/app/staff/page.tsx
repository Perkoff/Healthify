import { redirect } from "next/navigation";
import { StaffPortalClient } from "@/components/StaffPortalClient";
import {
  canAccessTenant,
  ensureActorRestaurantProvisioned,
  getAuthenticatedActor,
} from "@/lib/auth-guard";
import { loadDb } from "@/lib/perkoff-store";

export const dynamic = "force-dynamic";

export default async function StaffPortalPage({
  searchParams,
}: {
  searchParams: Promise<{ restaurant?: string; code?: string }>;
}) {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/staff/login?next=/staff");
  }

  ensureActorRestaurantProvisioned(actor);

  const { restaurant, code } = await searchParams;
  const db = loadDb();
  const authorizedTenants = db.tenants.filter((t) => canAccessTenant(actor, t));

  const requestedTenant = restaurant
    ? authorizedTenants.find((t) => t.slug === restaurant)
    : undefined;
  const initialSlug =
    requestedTenant?.slug || authorizedTenants[0]?.slug || "";

  return (
    <StaffPortalClient
      authorizedTenants={authorizedTenants}
      initialSlug={initialSlug}
      initialCode={code || ""}
      defaultCashierName={actor.displayName}
    />
  );
}

import Link from "next/link";
import { redirect } from "next/navigation";
import { RestaurantDashboardClient } from "@/components/RestaurantDashboardClient";
import {
  canAccessTenant,
  ensureActorRestaurantProvisioned,
  getAuthenticatedActor,
} from "@/lib/auth-guard";
import { loadDb } from "@/lib/perkoff-store";

export const dynamic = "force-dynamic";

export default async function RestaurantDashboardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const actor = await getAuthenticatedActor();

  if (!actor) {
    redirect(`/restaurant/login?next=${encodeURIComponent(`/restaurant/${slug}`)}`);
  }

  ensureActorRestaurantProvisioned(actor);

  const db = loadDb();
  const tenant = db.tenants.find((t) => t.slug === slug);

  if (!tenant) {
    return (
      <div className="min-h-screen bg-[#F1EFDF] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-8 text-center">
          <h1 className="font-heading font-bold text-2xl text-[#12244A]">
            Restaurant Not Found
          </h1>
          <p className="mt-2 text-sm text-[#42506E]">
            No restaurant tenant exists with slug <code>{slug}</code>.
          </p>
          <Link
            href="/restaurant"
            className="mt-6 inline-flex items-center justify-center rounded-pill bg-[#1A47AE] text-[#F1EFDF] font-heading font-semibold px-6 min-h-[44px]"
          >
            Back to Workspaces
          </Link>
        </div>
      </div>
    );
  }

  if (!canAccessTenant(actor, tenant)) {
    return (
      <div className="min-h-screen bg-[#F1EFDF] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[24px] bg-[#F8F7EE] border border-[#C94A38]/40 p-8 text-center">
          <h1 className="font-heading font-bold text-2xl text-[#C94A38]">
            403 — Access Denied
          </h1>
          <p className="mt-2 text-sm text-[#42506E]">
            Signed in as <strong>{actor.email}</strong>. You do not have
            permission to view <strong>{tenant.name}</strong>&apos;s isolated
            dashboard.
          </p>
          <Link
            href="/restaurant"
            className="mt-6 inline-flex items-center justify-center rounded-pill bg-[#1A47AE] text-[#F1EFDF] font-heading font-semibold px-6 min-h-[44px]"
          >
            Go to Your Workspace
          </Link>
        </div>
      </div>
    );
  }

  return <RestaurantDashboardClient slug={slug} />;
}

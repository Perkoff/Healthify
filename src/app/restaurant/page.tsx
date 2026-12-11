import Link from "next/link";
import { redirect } from "next/navigation";
import { Coffee, Store, ArrowRight, PlusCircle } from "lucide-react";
import { loadDb } from "@/lib/perkoff-store";
import {
  canAccessTenant,
  ensureActorRestaurantProvisioned,
  getAuthenticatedActor,
} from "@/lib/auth-guard";

export const dynamic = "force-dynamic";

export default async function RestaurantWorkspaceIndexPage() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/restaurant/login?next=/restaurant");
  }

  ensureActorRestaurantProvisioned(actor);

  const db = loadDb();
  const visibleTenants = db.tenants.filter((t) => canAccessTenant(actor, t));

  if (!actor.isSuperAdmin && visibleTenants.length === 1) {
    redirect(`/restaurant/${visibleTenants[0].slug}`);
  }

  return (
    <div className="min-h-screen bg-[#F1EFDF] py-12 px-4">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="w-11 h-11 rounded-full bg-[#1A47AE] text-[#F1EFDF] flex items-center justify-center"
            >
              <Coffee className="w-5 h-5" aria-hidden="true" />
            </Link>
            <div>
              <h1 className="font-heading font-bold text-2xl text-[#12244A]">
                Your Restaurant Workspaces
              </h1>
              <p className="text-sm text-[#42506E]">
                Signed in as <strong>{actor.email}</strong>
              </p>
            </div>
          </div>

          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-pill bg-[#1A47AE] text-[#F1EFDF] font-heading font-semibold text-sm px-5 min-h-[44px]"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            Register Restaurant
          </Link>
        </div>

        {visibleTenants.length === 0 ? (
          <div className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-8 text-center space-y-4">
            <h2 className="font-heading font-bold text-xl text-[#12244A]">
              No Restaurant Linked Yet
            </h2>
            <p className="text-sm text-[#42506E] max-w-md mx-auto">
              Your account does not have a provisioned restaurant workspace yet.
              Register a restaurant or ask your Super Admin to assign one.
            </p>
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-pill bg-[#1A47AE] text-[#F1EFDF] font-heading font-semibold text-sm px-6 min-h-[44px]"
            >
              Create Your Restaurant
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {visibleTenants.map((t) => (
              <div
                key={t.id}
                className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 shadow-sm flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="w-10 h-10 rounded-xl bg-[#E7E4D0] text-[#1A47AE] flex items-center justify-center">
                      <Store className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#2EAD6B]/15 text-[#196E42] text-xs font-bold uppercase">
                      {t.status}
                    </span>
                  </div>
                  <h2 className="mt-3 font-heading font-bold text-xl text-[#12244A]">
                    {t.name}
                  </h2>
                  <p className="text-xs text-[#42506E] mt-1">
                    {t.city || "Location not set"} • Owner: {t.ownerName} • Plan:{" "}
                    {t.subscriptionPlan}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/restaurant/${t.slug}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-pill bg-[#1A47AE] text-[#F1EFDF] font-heading font-semibold text-xs px-4 min-h-[40px]"
                  >
                    Open Dashboard
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href={`/join/${t.slug}`}
                    className="inline-flex items-center justify-center rounded-pill bg-[#E7E4D0] text-[#12244A] font-heading font-semibold text-xs px-4 min-h-[40px]"
                  >
                    QR Form
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

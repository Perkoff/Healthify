"use client";

import React from "react";
import Link from "next/link";
import { Coffee, Store, LogOut } from "lucide-react";
import { CashierRedemptionWidget } from "@/components/CashierRedemptionWidget";
import { useSupabaseUser } from "@/components/useSupabaseUser";
import type {
  Branch,
  CustomerCoupon,
  Tenant,
  TenantCustomer,
} from "@/lib/perkoff-types";

interface StaffPortalClientProps {
  authorizedTenants: Tenant[];
  initialSlug: string;
  initialCode?: string;
  defaultCashierName: string;
}

export function StaffPortalClient({
  authorizedTenants,
  initialSlug,
  initialCode = "",
  defaultCashierName,
}: StaffPortalClientProps) {
  const { user, signOut } = useSupabaseUser();
  const [selectedSlug, setSelectedSlug] = React.useState(initialSlug);
  const [dashboard, setDashboard] = React.useState<{
    tenant: Tenant;
    branches: Branch[];
    customers: TenantCustomer[];
    customerCoupons: CustomerCoupon[];
  } | null>(null);

  const loadTenant = React.useCallback(async (slug: string) => {
    if (!slug) return;
    const res = await fetch(
      `/api/restaurants/${encodeURIComponent(slug)}/dashboard`,
      { cache: "no-store" }
    );
    if (res.ok) {
      setDashboard(await res.json());
    }
  }, []);

  React.useEffect(() => {
    loadTenant(selectedSlug);
  }, [selectedSlug, loadTenant]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" }).catch(() => {});
    await signOut();
  };

  return (
    <div className="min-h-screen bg-[#F1EFDF]">
      <header className="bg-[#F8F7EE] border-b border-[#D4D3C6] px-4 sm:px-6 py-3">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="w-10 h-10 rounded-full bg-[#1A47AE] text-[#F1EFDF] flex items-center justify-center"
            >
              <Coffee className="w-5 h-5" aria-hidden="true" />
            </Link>
            <div>
              <h1 className="font-heading font-bold text-lg text-[#12244A]">
                Staff &amp; Cashier Redemption Portal
              </h1>
              <p className="text-xs text-[#42506E]">
                Validate coupons, record verified orders, and update guest loyalty
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {authorizedTenants.length > 0 && (
              <>
                <div className="inline-flex items-center gap-2 rounded-pill bg-[#E7E4D0] px-3 min-h-[40px]">
                  <Store className="w-4 h-4 text-[#1A47AE]" aria-hidden="true" />
                  <select
                    aria-label="Select restaurant"
                    value={selectedSlug}
                    onChange={(e) => setSelectedSlug(e.target.value)}
                    className="bg-transparent text-xs font-heading font-semibold text-[#12244A] focus:outline-none"
                  >
                    {authorizedTenants.map((t) => (
                      <option key={t.id} value={t.slug}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
                <Link
                  href={`/restaurant/${selectedSlug}`}
                  className="rounded-pill bg-[#1A47AE] text-[#F1EFDF] font-heading font-semibold text-xs px-4 min-h-[40px] inline-flex items-center"
                >
                  Admin Dashboard
                </Link>
              </>
            )}
            <button
              type="button"
              onClick={handleLogout}
              title={user?.email ?? undefined}
              className="rounded-pill border border-[#D4D3C6] px-3 min-h-[40px] text-xs font-semibold text-[#12244A] inline-flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {authorizedTenants.length === 0 ? (
          <div className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-8 text-center space-y-3">
            <h2 className="font-heading font-bold text-xl text-[#12244A]">
              No Restaurant Assigned
            </h2>
            <p className="text-sm text-[#42506E]">
              Your account is not linked to an active restaurant yet.
            </p>
            <Link
              href="/restaurant"
              className="inline-flex items-center justify-center rounded-pill bg-[#1A47AE] text-[#F1EFDF] font-heading font-semibold text-sm px-6 min-h-[44px]"
            >
              Go to Workspaces
            </Link>
          </div>
        ) : dashboard ? (
          <CashierRedemptionWidget
            tenantSlug={dashboard.tenant.slug}
            tenantName={dashboard.tenant.name}
            branches={dashboard.branches}
            customers={dashboard.customers}
            customerCoupons={dashboard.customerCoupons}
            initialCode={initialCode}
            defaultCashierName={defaultCashierName}
            onRedeemed={() => loadTenant(selectedSlug)}
          />
        ) : (
          <p className="text-sm text-[#42506E]">Loading cashier terminal...</p>
        )}
      </main>
    </div>
  );
}

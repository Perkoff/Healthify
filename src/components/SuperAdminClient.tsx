"use client";

import React from "react";
import Link from "next/link";
import {
  Shield,
  Coffee,
  Plus,
  PauseCircle,
  PlayCircle,
  Trash2,
  ExternalLink,
  LogOut,
  CheckCircle2,
  MessageCircle,
  FileText,
} from "lucide-react";
import { useSupabaseUser } from "./useSupabaseUser";
import type {
  AuditLog,
  GlobalTemplate,
  MessageLog,
  SubscriptionPlan,
  Tenant,
  TenantStatus,
} from "@/lib/perkoff-types";

interface SuperAdminPayload {
  kpis: {
    totalRestaurants: number;
    activeRestaurants: number;
    inactiveRestaurants: number;
    totalCustomers: number;
    totalCouponsGenerated: number;
    totalCouponsRedeemed: number;
    messagesDelivered: number;
    messagesFailed: number;
    mrrInr: number;
  };
  tenants: Array<
    Tenant & {
      customerCount: number;
      messagesCount: number;
      redeemedCount: number;
      revenueInr: number;
    }
  >;
  globalTemplates: GlobalTemplate[];
  recentMessages: MessageLog[];
  auditLogs: AuditLog[];
}

export function SuperAdminClient() {
  const { signOut } = useSupabaseUser();
  const [data, setData] = React.useState<SuperAdminPayload | null>(null);
  const [toast, setToast] = React.useState<string | null>(null);

  // Add Restaurant State
  const [name, setName] = React.useState("");
  const [ownerName, setOwnerName] = React.useState("");
  const [ownerEmail, setOwnerEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [city, setCity] = React.useState("");
  const [plan, setPlan] = React.useState<SubscriptionPlan>("growth");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  const fetchSummary = React.useCallback(async () => {
    const res = await fetch("/api/restaurants", { cache: "no-store" });
    if (res.ok) {
      setData(await res.json());
    }
  }, []);

  React.useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const handleAddRestaurant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !ownerName.trim() || !ownerEmail.trim()) return;
    const res = await fetch("/api/restaurants", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        ownerName,
        ownerEmail,
        phone,
        city,
        subscriptionPlan: plan,
      }),
    });
    if (res.ok) {
      const json = await res.json();
      setName("");
      setOwnerName("");
      setOwnerEmail("");
      setPhone("");
      setCity("");
      showToast(
        json.alreadyExists
          ? "Restaurant with this owner email already exists."
          : `Onboarded ${json.tenant.name} (/restaurant/${json.tenant.slug})!`
      );
      fetchSummary();
    }
  };

  const handleToggleStatus = async (slug: string, current: TenantStatus) => {
    const nextStatus: TenantStatus = current === "active" ? "suspended" : "active";
    await fetch(`/api/restaurants/${encodeURIComponent(slug)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: nextStatus,
      }),
    });
    showToast(`Restaurant ${nextStatus === "active" ? "reactivated" : "suspended"}.`);
    fetchSummary();
  };

  const handleChangePlan = async (slug: string, subscriptionPlan: SubscriptionPlan) => {
    await fetch(`/api/restaurants/${encodeURIComponent(slug)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subscriptionPlan,
      }),
    });
    showToast(`Updated plan to ${subscriptionPlan}.`);
    fetchSummary();
  };

  const handleDeleteRestaurant = async (slug: string, restaurantName: string) => {
    if (
      !window.confirm(
        `Delete ${restaurantName}? Data-retention safeguard: this permanently removes all tenant customers, coupons, and orders.`
      )
    ) {
      return;
    }
    await fetch(`/api/restaurants/${encodeURIComponent(slug)}`, {
      method: "DELETE",
    });
    showToast(`Removed ${restaurantName}.`);
    fetchSummary();
  };

  const handleAdminLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    await signOut();
  };

  if (!data) {
    return (
      <div className="min-h-screen bg-[#F1EFDF] flex items-center justify-center p-8">
        <p className="font-heading font-semibold text-lg text-[#12244A]">
          Loading Perkoff Super Admin...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1EFDF] text-[#12244A]">
      <header className="sticky top-0 z-30 bg-[#12244A] text-[#F1EFDF] px-4 sm:px-6 py-3.5 shadow-md">
        <div className="max-w-[1280px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="w-10 h-10 rounded-full bg-[#1A47AE] text-[#F1EFDF] flex items-center justify-center"
            >
              <Coffee className="w-5 h-5" aria-hidden="true" />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-heading font-bold text-lg text-[#F1EFDF] flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-[#8EA6E8]" aria-hidden="true" />
                  Perkoff Super Admin
                </h1>
              </div>
              <p className="text-xs text-[#D4D3C6]">
                Master Platform Control • perkoffres1612@gmail.com
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/restaurant"
              className="rounded-pill bg-[#1A47AE] hover:bg-[#163A86] text-[#F1EFDF] font-heading font-semibold text-xs px-4 min-h-[38px] inline-flex items-center"
            >
              Restaurant Portals
            </Link>
            <button
              type="button"
              onClick={handleAdminLogout}
              className="rounded-pill border border-[#F1EFDF]/30 px-3.5 min-h-[38px] text-xs font-semibold inline-flex items-center gap-1 hover:bg-[#1A47AE]"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-[#12244A] text-[#F1EFDF] px-5 py-3 shadow-phone text-sm font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#25D366]" aria-hidden="true" />
          {toast}
        </div>
      )}

      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Platform KPIs */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: "Active Restaurants", value: data.kpis.activeRestaurants },
            { label: "Inactive / Suspended", value: data.kpis.inactiveRestaurants },
            { label: "Platform Customers", value: data.kpis.totalCustomers },
            {
              label: "Coupons Redeemed",
              value: `${data.kpis.totalCouponsRedeemed}/${data.kpis.totalCouponsGenerated}`,
            },
            {
              label: "WhatsApp Delivered",
              value: `${data.kpis.messagesDelivered} (${data.kpis.messagesFailed} failed)`,
            },
            { label: "Subscription MRR", value: `₹${data.kpis.mrrInr}` },
          ].map((k) => (
            <div
              key={k.label}
              className="rounded-[20px] bg-[#F8F7EE] border border-[#D4D3C6] p-4 shadow-sm"
            >
              <p className="text-xs font-semibold text-[#42506E]">{k.label}</p>
              <p className="mt-1.5 font-heading font-bold text-xl text-[#12244A]">
                {k.value}
              </p>
            </div>
          ))}
        </section>

        {/* Onboard New Restaurant + Tenants Directory */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleAddRestaurant}
            className="lg:col-span-4 rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 space-y-3.5 h-fit"
          >
            <h2 className="font-heading font-bold text-lg text-[#12244A] flex items-center gap-2">
              <Plus className="w-5 h-5 text-[#1A47AE]" aria-hidden="true" />
              Add Restaurant Account
            </h2>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Restaurant Name (e.g. Mocha House)"
              className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] text-sm"
            />
            <input
              type="text"
              required
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Owner Name"
              className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] text-sm"
            />
            <input
              type="email"
              required
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              placeholder="Owner Email (login credential)"
              className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="WhatsApp Phone"
                className="min-h-[44px] px-3 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] text-sm"
              />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="City"
                className="min-h-[44px] px-3 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] text-sm"
              />
            </div>
            <select
              value={plan}
              onChange={(e) => setPlan(e.target.value as SubscriptionPlan)}
              className="w-full min-h-[44px] px-3 rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] text-sm"
            >
              <option value="starter">Starter — 500 customers (₹999/mo)</option>
              <option value="growth">Growth — 2,000 customers (₹2,499/mo)</option>
              <option value="business">Business — 5,000 customers (₹4,999/mo)</option>
              <option value="enterprise">Enterprise — 25,000 customers (₹9,999/mo)</option>
            </select>
            <button
              type="submit"
              className="w-full rounded-pill bg-[#1A47AE] hover:bg-[#163A86] text-[#F1EFDF] font-heading font-bold text-sm min-h-[46px]"
            >
              Create Tenant &amp; Provision Portal
            </button>
          </form>

          <div className="lg:col-span-8 rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 space-y-4">
            <h2 className="font-heading font-bold text-lg text-[#12244A]">
              All Restaurants ({data.tenants.length})
            </h2>
            {data.tenants.length === 0 ? (
              <div className="rounded-2xl bg-[#F1EFDF] border border-dashed border-[#D4D3C6] p-8 text-center text-sm text-[#42506E]">
                No restaurants onboarded yet. Use the form on the left to add
                your first restaurant account.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-[#D4D3C6] text-[#42506E]">
                      <th className="py-2.5 pr-3">Restaurant</th>
                      <th className="py-2.5 pr-3">Plan &amp; Limit</th>
                      <th className="py-2.5 pr-3">Usage</th>
                      <th className="py-2.5 pr-3">Status</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D4D3C6]/60">
                    {data.tenants.map((t) => (
                    <tr key={t.id}>
                      <td className="py-3 pr-3">
                        <p className="font-bold text-[#12244A]">{t.name}</p>
                        <p className="text-xs text-[#42506E]">
                          {t.ownerEmail} • {t.city}
                        </p>
                      </td>
                      <td className="py-3 pr-3">
                        <select
                          aria-label={`Plan for ${t.name}`}
                          value={t.subscriptionPlan}
                          onChange={(e) =>
                            handleChangePlan(t.slug, e.target.value as SubscriptionPlan)
                          }
                          className="rounded-xl bg-[#F1EFDF] border border-[#D4D3C6] px-2 py-1 text-xs font-semibold"
                        >
                          <option value="starter">Starter</option>
                          <option value="growth">Growth</option>
                          <option value="business">Business</option>
                          <option value="enterprise">Enterprise</option>
                        </select>
                        <p className="text-[11px] text-[#42506E] mt-1">
                          ₹{t.monthlyFeeInr}/mo
                        </p>
                      </td>
                      <td className="py-3 pr-3 text-xs">
                        <p className="font-semibold">
                          {t.customerCount} / {t.monthlyCustomerLimit} guests
                        </p>
                        <p className="text-[#42506E]">
                          {t.messagesCount} WA • ₹{t.revenueInr} rev
                        </p>
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                            t.status === "active"
                              ? "bg-[#2EAD6B]/20 text-[#196E42]"
                              : "bg-[#C94A38]/15 text-[#C94A38]"
                          }`}
                        >
                          {t.status}
                        </span>
                      </td>
                      <td className="py-3 text-right space-x-1.5 whitespace-nowrap">
                        <Link
                          href={`/restaurant/${t.slug}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-pill bg-[#1A47AE] text-[#F1EFDF] text-xs font-semibold"
                        >
                          Dashboard
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(t.slug, t.status)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-pill bg-[#E7E4D0] text-[#12244A] text-xs font-semibold"
                        >
                          {t.status === "active" ? (
                            <>
                              <PauseCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              Suspend
                            </>
                          ) : (
                            <>
                              <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" />
                              Activate
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRestaurant(t.slug, t.name)}
                          aria-label={`Delete ${t.name}`}
                          className="inline-flex items-center p-1.5 rounded-full bg-[#C94A38]/15 text-[#C94A38]"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            )}
          </div>
        </section>

        {/* Global Templates & Audit Logs */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 space-y-3">
            <h2 className="font-heading font-bold text-lg text-[#12244A] flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-[#25D366]" aria-hidden="true" />
              Global Meta WhatsApp Templates
            </h2>
            {data.globalTemplates.length === 0 ? (
              <p className="text-xs text-[#6F7A9A]">
                No global Meta WhatsApp templates configured yet.
              </p>
            ) : (
              data.globalTemplates.map((tpl) => (
                <div
                  key={tpl.id}
                  className="rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] p-3.5 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-[#12244A]">{tpl.name}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#25D366]/20 text-[#0F6E61] font-bold">
                      {tpl.category} • {tpl.status}
                    </span>
                  </div>
                  <p className="text-[#42506E]">{tpl.body}</p>
                </div>
              ))
            )}
          </div>

          <div className="rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-6 space-y-3">
            <h2 className="font-heading font-bold text-lg text-[#12244A] flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#1A47AE]" aria-hidden="true" />
              Platform Audit Logs
            </h2>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {data.auditLogs.length === 0 ? (
                <p className="text-xs text-[#6F7A9A]">No audit events recorded yet.</p>
              ) : (
                data.auditLogs.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-2xl bg-[#F1EFDF] border border-[#D4D3C6] p-3 text-xs flex items-start justify-between gap-2"
                  >
                    <div>
                      <p className="font-bold text-[#12244A]">{a.action}</p>
                      <p className="text-[#42506E]">{a.detail}</p>
                    </div>
                    <span className="text-[11px] text-[#6F7A9A] shrink-0">
                      {a.actorEmail}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

import Link from "next/link";
import { loadDb } from "@/lib/perkoff-store";
import { CustomerJoinClient } from "@/components/CustomerJoinClient";

export const dynamic = "force-dynamic";

export default async function JoinRestaurantPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ qr?: string }>;
}) {
  const { slug } = await params;
  const { qr } = await searchParams;
  const db = loadDb();
  const tenant = db.tenants.find((t) => t.slug === slug);

  if (!tenant) {
    return (
      <div className="min-h-screen bg-[#F1EFDF] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-[24px] bg-[#F8F7EE] border border-[#D4D3C6] p-8 text-center">
          <h1 className="font-heading font-bold text-2xl text-[#12244A]">
            Restaurant QR Not Found
          </h1>
          <p className="mt-2 text-sm text-[#42506E]">
            This registration link does not match an active restaurant.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center justify-center rounded-pill bg-[#1A47AE] text-[#F1EFDF] font-heading font-semibold px-6 min-h-[44px]"
          >
            Back to Perkoff
          </Link>
        </div>
      </div>
    );
  }

  const welcomeCoupon =
    db.coupons.find(
      (c) => c.tenantId === tenant.id && c.category === "welcome" && c.isActive
    ) || null;

  return (
    <CustomerJoinClient
      tenant={tenant}
      welcomeCoupon={welcomeCoupon}
      qrCode={qr}
    />
  );
}

import { redirect } from "next/navigation";
import { SuperAdminClient } from "@/components/SuperAdminClient";
import { isSuperAdminSession } from "@/lib/super-admin-auth";

export const dynamic = "force-dynamic";

export default async function SuperAdminPage() {
  const authorized = await isSuperAdminSession();
  if (!authorized) {
    redirect("/admin/login?next=/admin");
  }
  return <SuperAdminClient />;
}

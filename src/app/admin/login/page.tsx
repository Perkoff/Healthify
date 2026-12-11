import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Super Admin Login | Perkoff",
};

export default function SuperAdminLoginPage() {
  return (
    <Suspense>
      <AuthForm mode="login" portal="super_admin" />
    </Suspense>
  );
}

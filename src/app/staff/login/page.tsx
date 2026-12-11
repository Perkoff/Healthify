import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Staff & Cashier Login | Perkoff",
};

export default function StaffLoginPage() {
  return (
    <Suspense>
      <AuthForm mode="login" portal="staff" />
    </Suspense>
  );
}

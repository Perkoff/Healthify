import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Restaurant Portal Login | Perkoff",
};

export default function RestaurantLoginPage() {
  return (
    <Suspense>
      <AuthForm mode="login" portal="restaurant_admin" />
    </Suspense>
  );
}

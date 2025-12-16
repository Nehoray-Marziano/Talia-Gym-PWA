import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AdminLayoutWrapper from "./AdminLayoutWrapper";
import AdminLayoutClient from "./AdminLayoutClient";

/**
 * Admin Layout (Server Component)
 *
 * Server-side authentication check and provider setup for admin routes
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Server-side authentication check
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Redirect to login if not authenticated
  if (!user) {
    redirect("/login");
  }

  return (
    <AdminLayoutWrapper>
      <AdminLayoutClient>{children}</AdminLayoutClient>
    </AdminLayoutWrapper>
  );
}

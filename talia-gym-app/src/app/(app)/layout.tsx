import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import AppLayoutClient from "./AppLayoutClient";

/**
 * Protected App Layout
 *
 * This layout wraps all authenticated pages within the (app) route group.
 * It performs server-side authentication checks and redirects unauthenticated
 * users to the login page.
 *
 * Features:
 * - Server-side authentication check
 * - Redirect to /login if not authenticated
 * - User context provider for shared user state
 * - Page transition animations
 * - Bottom navigation bar
 */
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Server-side authentication check
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Protect this route - redirect to login if not authenticated
  if (!user) {
    redirect("/login");
  }

  return <AppLayoutClient>{children}</AppLayoutClient>;
}

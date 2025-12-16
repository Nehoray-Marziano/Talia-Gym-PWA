"use client";

import { ReactNode } from "react";
import { UserProvider } from "@/contexts/UserContext";

/**
 * Admin Layout Wrapper
 *
 * Provides UserProvider context for admin routes
 */
export default function AdminLayoutWrapper({
  children,
}: {
  children: ReactNode;
}) {
  return <UserProvider>{children}</UserProvider>;
}

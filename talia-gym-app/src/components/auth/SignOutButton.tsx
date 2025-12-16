"use client";

import { Button } from "@/components/ui/button";
import { signOut } from "@/app/actions/auth";
import { LogOut } from "lucide-react";

/**
 * SignOutButton Component
 *
 * A button that triggers the sign-out server action.
 * Uses the shadcn/ui Button component with a destructive variant.
 */
export default function SignOutButton() {
  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <Button
      onClick={handleSignOut}
      variant="destructive"
      className="w-full sm:w-auto"
    >
      <LogOut className="w-4 h-4 ml-2" />
      התנתקות
    </Button>
  );
}

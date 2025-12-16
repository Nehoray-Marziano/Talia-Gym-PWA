"use client";

import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

/**
 * GoogleSignInButton Component
 * Handles Google OAuth authentication flow via Supabase
 *
 * Prerequisites:
 * - Google OAuth provider must be enabled in Supabase dashboard
 * - Google Cloud credentials configured in Supabase
 * - Auth callback route must be set up at /auth/callback
 */
export default function GoogleSignInButton() {
  const supabase = createClient();

  const handleGoogleSignIn = async () => {
    // Get the current URL to handle both localhost and network IPs
    const currentOrigin =
      typeof window !== "undefined" ? window.location.origin : "";

    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${currentOrigin}/auth/callback`,
        queryParams: {
          access_type: "offline",
          prompt: "consent",
        },
      },
    });
  };

  return (
    <Button onClick={handleGoogleSignIn} variant="outline" className="w-full">
      התחבר עם Google
    </Button>
  );
}

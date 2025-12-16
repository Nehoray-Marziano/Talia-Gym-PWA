import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { Dumbbell } from "lucide-react";

/**
 * Home Page - Landing/Login Page
 *
 * This page checks if the user is already authenticated.
 * - If authenticated: redirect to /dashboard
 * - If not authenticated: show sign-in page
 */
export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // If user is already logged in, redirect to dashboard
  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-neutral-950 dark:to-neutral-900 p-4">
      <div className="w-full max-w-md">
        {/* Card Container */}
        <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-2xl p-8 space-y-6">
          {/* Logo/Icon */}
          <div className="flex justify-center">
            <div className="bg-neutral-900 dark:bg-neutral-100 rounded-full p-4">
              <Dumbbell className="w-12 h-12 text-white dark:text-neutral-900" />
            </div>
          </div>

          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
              Welcome to Talia Gym
            </h1>
            <p className="text-neutral-600 dark:text-neutral-400">
              Sign in to book your sessions and manage your membership
            </p>
          </div>

          {/* Google Sign In Button */}
          <div className="pt-4">
            <GoogleSignInButton />
          </div>

          {/* Footer */}
          <div className="text-center text-sm text-neutral-500 dark:text-neutral-500 pt-4 border-t border-neutral-200 dark:border-neutral-700">
            By signing in, you agree to our Terms of Service and Privacy Policy
          </div>
        </div>
      </div>
    </div>
  );
}

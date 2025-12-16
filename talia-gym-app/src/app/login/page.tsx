"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { Dumbbell } from "lucide-react";

/**
 * Login Page
 *
 * Public login page for unauthenticated users.
 * If the user is already authenticated, they are redirected to the dashboard.
 */
export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      // If user is already logged in, redirect to dashboard
      if (user) {
        router.push("/dashboard");
      } else {
        setLoading(false);
      }
    };
    checkUser();
  }, [router]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-neutral-600 dark:text-neutral-400">טוען...</div>
      </div>
    );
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
              ברוכים הבאים
            </h1>
            <p className="text-neutral-600 dark:text-neutral-400">
              התחבר כדי לגשת לחשבון שלך
            </p>
          </div>

          {/* Google Sign In Button */}
          <div className="pt-4">
            <GoogleSignInButton />
          </div>

          {/* Footer */}
          <div className="text-center text-sm text-neutral-500 dark:text-neutral-500 pt-4 border-t border-neutral-200 dark:border-neutral-700">
            בהתחברות, אתה מסכים לתנאי השירות ומדיניות הפרטיות שלנו
          </div>
        </div>
      </div>
    </div>
  );
}

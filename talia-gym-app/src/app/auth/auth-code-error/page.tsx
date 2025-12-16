import Link from "next/link";
import { AlertCircle, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Auth Code Error Page
 *
 * This page is shown when there's an error during the OAuth callback.
 * It provides a user-friendly error message and a link back to the home page.
 */
export default function AuthCodeErrorPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-red-50 to-orange-100 dark:from-red-950 dark:to-orange-900 p-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-2xl p-8 space-y-6">
          {/* Error Icon */}
          <div className="flex justify-center">
            <div className="bg-red-100 dark:bg-red-900 rounded-full p-4">
              <AlertCircle className="w-12 h-12 text-red-600 dark:text-red-400" />
            </div>
          </div>

          {/* Error Message */}
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">
              Authentication Error
            </h1>
            <p className="text-neutral-600 dark:text-neutral-400">
              We encountered an error while signing you in. This could be due
              to:
            </p>
          </div>

          {/* Error Reasons */}
          <ul className="text-sm text-neutral-600 dark:text-neutral-400 space-y-2 bg-neutral-50 dark:bg-neutral-900 rounded-lg p-4">
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>An invalid or expired authentication code</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Network connectivity issues</span>
            </li>
            <li className="flex items-start">
              <span className="mr-2">•</span>
              <span>Server configuration problems</span>
            </li>
          </ul>

          {/* Action Button */}
          <div className="pt-4">
            <Link href="/" className="block">
              <Button className="w-full" variant="default">
                <Home className="w-4 h-4 mr-2" />
                Back to Home
              </Button>
            </Link>
          </div>

          {/* Support Info */}
          <div className="text-center text-sm text-neutral-500 dark:text-neutral-500 pt-4 border-t border-neutral-200 dark:border-neutral-700">
            If this problem persists, please contact support@taliagym.com
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import SignOutButton from "@/components/auth/SignOutButton";
import { Mail, Calendar, Shield } from "lucide-react";
import { hebrew } from "@/lib/hebrew";
import { useUser } from "@/contexts/UserContext";

/**
 * Profile Page
 *
 * Displays user profile information, account settings, and membership details.
 * Users can view their personal information, change language, and sign out.
 */
export default function ProfilePage() {
  const { user, loading } = useUser();

  if (loading || !user) return null;

  // Format the date the user was created
  const joinedDate = new Date(user.created_at).toLocaleDateString("he-IL", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-neutral-900 dark:text-neutral-50">
          {hebrew.profile.title}
        </h1>
        <p className="text-neutral-600 dark:text-neutral-400 mt-2">
          {hebrew.profile.subtitle}
        </p>
      </div>

      {/* Profile Information Card */}
      <div className="bg-white dark:bg-neutral-900 rounded-lg shadow border border-neutral-200 dark:border-neutral-800">
        <div className="p-6 border-b border-neutral-200 dark:border-neutral-800">
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50">
            {hebrew.profile.accountInfo}
          </h2>
        </div>

        <div className="p-6 space-y-6">
          {/* Email */}
          <div className="flex items-start gap-4 rtl:gap-4">
            <div className="bg-blue-100 dark:bg-blue-900 rounded-full p-3">
              <Mail className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                {hebrew.profile.email}
              </p>
              <p className="text-neutral-900 dark:text-neutral-50 font-medium mt-1">
                {user.email}
              </p>
            </div>
          </div>

          {/* Member Since */}
          <div className="flex items-start gap-4 rtl:gap-4">
            <div className="bg-emerald-100 dark:bg-emerald-900 rounded-full p-3">
              <Calendar className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                {hebrew.profile.memberSince}
              </p>
              <p className="text-neutral-900 dark:text-neutral-50 font-medium mt-1">
                {joinedDate}
              </p>
            </div>
          </div>

          {/* Auth Provider */}
          <div className="flex items-start gap-4 rtl:gap-4">
            <div className="bg-orange-100 dark:bg-orange-900 rounded-full p-3">
              <Shield className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-neutral-600 dark:text-neutral-400">
                {hebrew.auth.signIn}
              </p>
              <p className="text-neutral-900 dark:text-neutral-50 font-medium mt-1 capitalize">
                {user.app_metadata.provider || "Email"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Account Actions */}
      <div className="bg-white dark:bg-neutral-900 rounded-lg shadow border border-neutral-200 dark:border-neutral-800">
        <div className="p-6 border-b border-neutral-200 dark:border-neutral-800">
          <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50">
            {hebrew.profile.accountInfo}
          </h2>
        </div>

        <div className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-neutral-900 dark:text-neutral-50">
                {hebrew.auth.signOut}
              </p>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                {hebrew.auth.signOut}
              </p>
            </div>
            <SignOutButton />
          </div>
        </div>
      </div>
    </div>
  );
}

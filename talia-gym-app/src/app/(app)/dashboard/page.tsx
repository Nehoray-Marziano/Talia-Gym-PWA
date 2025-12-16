"use client";

import { Calendar, Dumbbell, TrendingUp, Users, Shield } from "lucide-react";
import { hebrew } from "@/lib/hebrew";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { hapticLight } from "@/lib/haptics";
import { usePrefetchOnInteraction } from "@/hooks/usePrefetch";
import { useUser } from "@/contexts/UserContext";

/**
 * Dashboard Page
 *
 * The main dashboard for authenticated users.
 * Displays an overview of gym activities, upcoming sessions, and quick stats.
 * Now with instant navigation feedback!
 */
export default function DashboardPage() {
  const router = useRouter();
  const { isAdmin, loading } = useUser();

  // Prefetch on interaction
  const adminPrefetch = usePrefetchOnInteraction("/admin");
  const bookingsPrefetch = usePrefetchOnInteraction("/bookings/new");

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-neutral-50">
            {hebrew.dashboard.title}
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400 mt-2">
            {hebrew.dashboard.subtitle}
          </p>
        </div>
        {/* Admin Access Button - Only visible for admins */}
        {!loading && isAdmin && (
          <motion.div
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.05 }}
          >
            <Link
              href="/admin"
              {...adminPrefetch}
              onClick={(e) => {
                e.preventDefault();
                hapticLight();
                router.push("/admin");
              }}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white rounded-lg transition-all duration-75 shadow-md"
            >
              <Shield className="w-5 h-5" />
              <span className="font-medium">Admin Panel</span>
            </Link>
          </motion.div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {/* Stat Card 1 */}
        <div className="bg-white dark:bg-neutral-900 rounded-lg shadow p-4 sm:p-6 border border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 truncate">
                {hebrew.dashboard.stats.totalBookings}
              </p>
              <p className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-neutral-50 mt-1">
                12
              </p>
            </div>
            <div className="bg-emerald-100 dark:bg-emerald-900 rounded-full p-2.5 sm:p-3 flex-shrink-0">
              <Dumbbell className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
        </div>

        {/* Stat Card 2 */}
        <div className="bg-white dark:bg-neutral-900 rounded-lg shadow p-4 sm:p-6 border border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 truncate">
                {hebrew.dashboard.stats.bookingsThisMonth}
              </p>
              <p className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-neutral-50 mt-1">
                8
              </p>
            </div>
            <div className="bg-blue-100 dark:bg-blue-900 rounded-full p-2.5 sm:p-3 flex-shrink-0">
              <Calendar className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        {/* Stat Card 3 */}
        <div className="bg-white dark:bg-neutral-900 rounded-lg shadow p-4 sm:p-6 border border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 truncate">
                {hebrew.dashboard.stats.upcomingSessions}
              </p>
              <p className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-neutral-50 mt-1">
                5
              </p>
            </div>
            <div className="bg-orange-100 dark:bg-orange-900 rounded-full p-2.5 sm:p-3 flex-shrink-0">
              <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </div>

        {/* Stat Card 4 */}
        <div className="bg-white dark:bg-neutral-900 rounded-lg shadow p-4 sm:p-6 border border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 truncate">
                {hebrew.dashboard.stats.completedSessions}
              </p>
              <p className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-neutral-50 mt-1">
                24
              </p>
            </div>
            <div className="bg-purple-100 dark:bg-purple-900 rounded-full p-2.5 sm:p-3 flex-shrink-0">
              <Users className="w-5 h-5 sm:w-6 sm:h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Upcoming Sessions */}
      <div className="bg-white dark:bg-neutral-900 rounded-lg shadow p-4 sm:p-6 border border-neutral-200 dark:border-neutral-800">
        <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50 mb-4">
          {hebrew.dashboard.upcomingTitle}
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-neutral-50 dark:bg-neutral-800 rounded-lg">
            <div className="flex items-center gap-4 rtl:gap-4">
              <div className="bg-emerald-100 dark:bg-emerald-900 rounded-full p-2">
                <Dumbbell className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <p className="font-medium text-neutral-900 dark:text-neutral-50">
                  {hebrew.bookings.status.confirmed}
                </p>
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  היום
                </p>
              </div>
            </div>
            <span className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
              {hebrew.bookings.status.confirmed}
            </span>
          </div>

          <div className="text-center py-8 text-neutral-500 dark:text-neutral-500">
            <p>{hebrew.dashboard.upcomingEmpty}</p>
            <p className="text-sm mt-1">{hebrew.dashboard.upcomingEmptyDesc}</p>
          </div>
        </div>
      </div>

      {/* Book Now CTA */}
      <motion.div whileTap={{ scale: 0.98 }} transition={{ duration: 0.05 }}>
        <Link
          href="/bookings/new"
          {...bookingsPrefetch}
          onClick={(e) => {
            e.preventDefault();
            hapticLight();
            router.push("/bookings/new");
          }}
          className="block w-full bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-700 hover:to-emerald-600 active:from-emerald-800 active:to-emerald-700 text-white text-center py-4 px-6 rounded-xl shadow-lg transition-all duration-75 font-semibold text-lg"
        >
          {hebrew.bookings.bookNew}
        </Link>
      </motion.div>
    </div>
  );
}

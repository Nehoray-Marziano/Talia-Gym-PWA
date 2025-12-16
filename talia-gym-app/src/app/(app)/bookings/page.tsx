"use client";

import { Calendar, Clock, MapPin, Plus } from "lucide-react";
import { hebrew } from "@/lib/hebrew";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

/**
 * Bookings Page
 *
 * Displays all user's gym session bookings - past, present, and future.
 * Users can view booking details and manage their reservations.
 */
export default function BookingsPage() {
  
  const router = useRouter();

  // Mock booking data (will be replaced with real data from Supabase later)
  const upcomingBookings = [
    {
      id: 1,
      title: "Strength Training",
      date: hebrew.date.today,
      time: "6:00 PM - 7:00 PM",
      location: "Main Gym Floor",
      status: "confirmed",
    },
    {
      id: 2,
      title: "Yoga Class",
      date: hebrew.date.tomorrow,
      time: "8:00 AM - 9:00 AM",
      location: "Studio A",
      status: "confirmed",
    },
  ];

  const pastBookings = [
    {
      id: 3,
      title: "Cardio Session",
      date: hebrew.date.yesterday,
      time: "7:00 PM - 8:00 PM",
      location: "Cardio Zone",
      status: "completed",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 dark:text-neutral-50">
            {hebrew.bookings.title}
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400 mt-2">
            {hebrew.bookings.subtitle}
          </p>
        </div>
        <Button
          onClick={() => router.push("/bookings/new")}
          className="bg-emerald-600 hover:bg-emerald-700 shrink-0"
        >
          <Plus className="w-4 h-4 mr-2 rtl:ml-2 rtl:mr-0" />
          {hebrew.bookings?.scheduleWorkout || "Schedule Workout"}
        </Button>
      </div>

      {/* Upcoming Bookings */}
      <div>
        <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50 mb-4">
          {hebrew.bookings.upcomingTitle}
        </h2>
        <div className="space-y-4">
          {upcomingBookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white dark:bg-neutral-900 rounded-lg shadow p-6 border border-neutral-200 dark:border-neutral-800"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-3 flex-1">
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">
                      {booking.title}
                    </h3>
                    <span className="inline-block mt-1 px-2 py-1 text-xs font-medium bg-emerald-100 dark:bg-emerald-900 text-emerald-700 dark:text-emerald-300 rounded">
                      {booking.status}
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-sm text-neutral-600 dark:text-neutral-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      {booking.date}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {booking.time}
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      {booking.location}
                    </div>
                  </div>
                </div>

                <button className="shrink-0 px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                  {hebrew.common.cancel}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Past Bookings */}
      <div>
        <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50 mb-4">
          {hebrew.bookings.pastTitle}
        </h2>
        <div className="space-y-4">
          {pastBookings.map((booking) => (
            <div
              key={booking.id}
              className="bg-white dark:bg-neutral-900 rounded-lg shadow p-6 border border-neutral-200 dark:border-neutral-800 opacity-75"
            >
              <div className="space-y-3">
                <div>
                  <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">
                    {booking.title}
                  </h3>
                  <span className="inline-block mt-1 px-2 py-1 text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 rounded">
                    {booking.status}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-sm text-neutral-600 dark:text-neutral-400">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {booking.date}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    {booking.time}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    {booking.location}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

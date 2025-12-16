"use client";

import { useEffect, useState, useMemo } from "react";
import { Clock, Users, ChevronLeft, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { hebrew } from "@/lib/hebrew";
import { useSessionsByDate, useSessionDates } from "@/hooks/useAdminQueries";

/**
 * Admin Schedule Page
 *
 * Combined today's and future schedule with compact calendar picker
 * Now connected to real Supabase database!
 */
export default function AdminSchedulePage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [currentTime, setCurrentTime] = useState(new Date());

  const year = selectedDate.getFullYear();
  const month = selectedDate.getMonth();

  // Fetch sessions for selected date
  const { sessions, loading: sessionsLoading } =
    useSessionsByDate(selectedDate);

  // Memoize month boundaries to prevent unnecessary re-renders
  const { firstDayOfMonth, lastDayOfMonth } = useMemo(() => {
    return {
      firstDayOfMonth: new Date(year, month, 1),
      lastDayOfMonth: new Date(year, month + 1, 0),
    };
  }, [year, month]);

  // Fetch dates that have sessions for calendar indicators
  const { dates: sessionDates } = useSessionDates(
    firstDayOfMonth,
    lastDayOfMonth
  );

  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const formatDate = (date: Date) => {
    const locale = "he-IL";
    return date.toLocaleDateString(locale, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const monthNames = [
    "ינואר",
    "פברואר",
    "מרץ",
    "אפריל",
    "מאי",
    "יוני",
    "יולי",
    "אוגוסט",
    "ספטמבר",
    "אוקטובר",
    "נובמבר",
    "דצמבר",
  ];

  const dayNames = ["א", "ב", "ג", "ד", "ה", "ו", "ש"];

  // Get first day of month and number of days
  const daysInMonth = lastDayOfMonth.getDate();
  const startingDayOfWeek = firstDayOfMonth.getDay();

  const previousMonth = () => {
    setSelectedDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setSelectedDate(new Date(year, month + 1, 1));
  };

  const selectDate = (day: number) => {
    const date = new Date(year, month, day);
    setSelectedDate(date);
  };

  const isToday = (day: number) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    );
  };

  const isSelected = (day: number) => {
    return (
      day === selectedDate.getDate() &&
      month === selectedDate.getMonth() &&
      year === selectedDate.getFullYear()
    );
  };

  const hasEvents = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(
      day
    ).padStart(2, "0")}`;
    return sessionDates.includes(dateStr);
  };

  const isSessionActive = (startTime: string, endTime: string) => {
    // Only highlight if selected date is today
    const today = new Date();
    if (
      selectedDate.getDate() !== today.getDate() ||
      selectedDate.getMonth() !== today.getMonth() ||
      selectedDate.getFullYear() !== today.getFullYear()
    ) {
      return false;
    }

    const sessionStart = new Date(startTime);
    const sessionEnd = new Date(endTime);
    return currentTime >= sessionStart && currentTime < sessionEnd;
  };

  const getCapacityColor = (enrolled: number, capacity: number) => {
    const percentage = (enrolled / capacity) * 100;
    if (percentage >= 90) return "text-red-600 dark:text-red-400";
    if (percentage >= 70) return "text-orange-600 dark:text-orange-400";
    return "text-emerald-600 dark:text-emerald-400";
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("he-IL", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  // Generate calendar days array
  const calendarDays = [];
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push(null);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Compact Calendar */}
      <Card className="p-4 sm:p-6 overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg sm:text-xl font-bold text-neutral-900 dark:text-neutral-50">
            {monthNames[month]} {year}
          </h3>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={previousMonth}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={nextMonth}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {dayNames.map((day) => (
            <div
              key={day}
              className="text-center text-xs font-semibold text-neutral-600 dark:text-neutral-400 py-2"
            >
              {day}
            </div>
          ))}

          {calendarDays.map((day, index) => {
            if (day === null) {
              return <div key={`empty-${index}`} />;
            }

            return (
              <button
                key={day}
                onClick={() => selectDate(day)}
                className={`
                  relative aspect-square rounded-lg p-1 sm:p-2 text-center transition-all text-sm
                  ${
                    isSelected(day)
                      ? "bg-emerald-500 text-white font-bold shadow-lg scale-105"
                      : isToday(day)
                      ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 font-semibold"
                      : "hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300"
                  }
                `}
              >
                <span>{day}</span>
                {hasEvents(day) && (
                  <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2">
                    <div
                      className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${
                        isSelected(day) ? "bg-white" : "bg-emerald-500"
                      }`}
                    />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-neutral-50">
            {isToday(selectedDate.getDate()) &&
            selectedDate.getMonth() === new Date().getMonth() &&
            selectedDate.getFullYear() === new Date().getFullYear()
              ? hebrew.admin.todaysSchedule
              : hebrew.admin.upcomingSchedule}
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
            {formatDate(selectedDate)}
          </p>
        </div>
        <div className="text-sm text-neutral-500 dark:text-neutral-400">
          {sessionsLoading ? (
            <span>Loading...</span>
          ) : (
            <>
              {sessions.length}{" "}
              {sessions.length === 1
                ? hebrew.admin.sessionScheduled
                : hebrew.admin.sessionsScheduled}
            </>
          )}
        </div>
      </div>

      {/* Sessions List */}
      <div className="space-y-3 sm:space-y-4">
        {sessionsLoading ? (
          <Card className="p-8 sm:p-12 text-center">
            <p className="text-neutral-500 dark:text-neutral-400">
              Loading sessions...
            </p>
          </Card>
        ) : sessions.length === 0 ? (
          <Card className="p-8 sm:p-12 text-center">
            <p className="text-neutral-500 dark:text-neutral-400">
              {hebrew.admin.noSessions}
            </p>
          </Card>
        ) : (
          sessions.map((session) => {
            const isActive = isSessionActive(
              session.start_time,
              session.end_time
            );
            const sessionName = session.name;

            return (
              <Card
                key={session.id}
                className={`p-4 sm:p-6 transition-all overflow-hidden ${
                  isActive
                    ? "border-2 border-emerald-500 shadow-lg"
                    : "hover:shadow-md"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  {/* Time */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`p-2 sm:p-3 rounded-lg flex-shrink-0 ${
                        isActive
                          ? "bg-emerald-100 dark:bg-emerald-900/30"
                          : "bg-neutral-100 dark:bg-neutral-800"
                      }`}
                    >
                      <Clock
                        className={`w-5 h-5 sm:w-6 sm:h-6 ${
                          isActive
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-neutral-600 dark:text-neutral-400"
                        }`}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-base sm:text-lg text-neutral-900 dark:text-neutral-50">
                        {formatTime(session.start_time)}
                      </div>
                      <div className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
                        {formatTime(session.end_time)}
                      </div>
                    </div>
                  </div>

                  {/* Session Name */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg sm:text-xl font-semibold text-neutral-900 dark:text-neutral-50 truncate">
                      {sessionName}
                    </h3>
                    {isActive && (
                      <span className="inline-flex items-center gap-1 mt-1 px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-xs font-medium rounded-full">
                        <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                        {hebrew.admin.inProgress}
                      </span>
                    )}
                  </div>

                  {/* Capacity */}
                  <div className="flex items-center gap-3 justify-between sm:justify-end">
                    <div className="text-left sm:text-right">
                      <div
                        className={`text-xl sm:text-2xl font-bold ${getCapacityColor(
                          session.enrolled_count,
                          session.capacity
                        )}`}
                      >
                        {session.enrolled_count} / {session.capacity}
                      </div>
                      <div className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400">
                        {hebrew.admin.participants}
                      </div>
                    </div>
                    <div className="p-2 sm:p-3 rounded-lg bg-neutral-100 dark:bg-neutral-800 flex-shrink-0">
                      <Users className="w-5 h-5 sm:w-6 sm:h-6 text-neutral-600 dark:text-neutral-400" />
                    </div>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

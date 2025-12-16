"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTrainee } from "@/hooks/useAdminQueries";

// Session type for rendering
interface SessionData {
  id: string;
  session_id: string;
  start_time: string;
  end_time: string;
  name: string;
  name_he: string;
  status: "confirmed" | "cancelled";
  attended?: boolean;
}

/**
 * Trainee Detail Page (Admin)
 *
 * Shows detailed information about a specific trainee including upcoming and past sessions
 * Now connected to real database!
 */
export default function AdminTraineeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { id } = use(params);

  // Fetch trainee data from database
  const { trainee, loading, error } = useTrainee(id);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("he-IL", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString("he-IL", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  // Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <Button
          variant="outline"
          onClick={() => router.push("/admin/trainees")}
          className="gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          חזרה למתאמנים
        </Button>
        <Card className="p-12 text-center">
          <div className="flex items-center justify-center gap-3">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-lg text-neutral-500 dark:text-neutral-400">
              טוען נתוני מתאמן...
            </p>
          </div>
        </Card>
      </div>
    );
  }

  // Error state
  if (error || !trainee) {
    return (
      <div className="space-y-6">
        <Button
          variant="outline"
          onClick={() => router.push("/admin/trainees")}
          className="gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          חזרה למתאמנים
        </Button>
        <Card className="p-12 text-center bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
          <p className="text-red-600 dark:text-red-400 text-lg">
            {error ? `שגיאה: ${error.message}` : "מתאמן לא נמצא"}
          </p>
        </Card>
      </div>
    );
  }

  // Calculate attendance rate from past sessions
  const attendanceRate =
    trainee && trainee.pastSessions.length > 0
      ? Math.round(
          (trainee.pastSessions.filter((s) => s.attended === true).length /
            trainee.pastSessions.length) *
            100
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button
        variant="outline"
        onClick={() => router.push("/admin/trainees")}
        className="gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        חזרה למתאמנים
      </Button>

      {/* Trainee Header */}
      <Card className="p-6">
        <div className="flex items-start gap-6">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white text-3xl font-bold flex-shrink-0">
            {(trainee.full_name || trainee.email)
              .split(" ")
              .map((n: string) => n[0])
              .join("")
              .toUpperCase()}
          </div>

          {/* Info */}
          <div className="flex-1">
            <h2 className="text-3xl font-bold text-neutral-900 dark:text-neutral-50 mb-3">
              {trainee.full_name || trainee.email}
            </h2>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
                <Mail className="w-4 h-4" />
                <a
                  href={`mailto:${trainee.email}`}
                  className="hover:text-emerald-600 dark:hover:text-emerald-400"
                >
                  {trainee.email}
                </a>
              </div>

              {trainee.phone && (
                <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400">
                  <Phone className="w-4 h-4" />
                  <a
                    href={`tel:${trainee.phone}`}
                    className="hover:text-emerald-600 dark:hover:text-emerald-400"
                  >
                    {trainee.phone}
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
              <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                {trainee.upcomingSessions.length}
              </div>
              <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                קרובים
              </div>
            </div>
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {attendanceRate}%
              </div>
              <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
                נוכחות
              </div>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Sessions */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50 flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            אימונים קרובים
          </h3>

          {trainee.upcomingSessions.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-neutral-500 dark:text-neutral-400">
                אין אימונים קרובים
              </p>
            </Card>
          ) : (
            trainee.upcomingSessions.map((session: SessionData) => (
              <Card
                key={session.id}
                className="p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 mt-1">
                    <Clock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-neutral-900 dark:text-neutral-50">
                      {session.name}
                    </h4>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                      {formatDate(session.start_time)}
                    </p>
                    <p className="text-sm text-neutral-500 dark:text-neutral-500">
                      {formatTime(session.start_time)} -{" "}
                      {formatTime(session.end_time)}
                    </p>
                    <span
                      className={`inline-block mt-2 px-2 py-1 rounded-full text-xs font-medium ${
                        session.status === "confirmed"
                          ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
                          : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                      }`}
                    >
                      {session.status === "confirmed" ? "מאושר" : "מבוטל"}
                    </span>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Past Sessions */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            אימונים קודמים
          </h3>

          {trainee.pastSessions.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-neutral-500 dark:text-neutral-400">
                אין אימונים קודמים
              </p>
            </Card>
          ) : (
            trainee.pastSessions.map((session: SessionData) => (
              <Card
                key={session.id}
                className="p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`p-2 rounded-lg mt-1 ${
                      session.attended
                        ? "bg-emerald-100 dark:bg-emerald-900/30"
                        : "bg-red-100 dark:bg-red-900/30"
                    }`}
                  >
                    {session.attended ? (
                      <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-neutral-900 dark:text-neutral-50">
                      {session.name}
                    </h4>
                    <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                      {formatDate(session.start_time)}
                    </p>
                    <p className="text-sm text-neutral-500 dark:text-neutral-500">
                      {formatTime(session.start_time)} -{" "}
                      {formatTime(session.end_time)}
                    </p>
                    <span
                      className={`inline-block mt-2 px-2 py-1 rounded-full text-xs font-medium ${
                        session.attended
                          ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300"
                          : "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300"
                      }`}
                    >
                      {session.attended ? "נכח" : "לא הגיע"}
                    </span>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

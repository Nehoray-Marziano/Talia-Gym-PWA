"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Mail, User, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useTrainees } from "@/hooks/useAdminQueries";

/**
 * Trainees Master List Page (Admin)
 *
 * Searchable list of all registered users - now connected to real database!
 */
export default function AdminTraineesPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch trainees from database with search query
  const { trainees, loading, error } = useTrainees(searchQuery);

  const handleSelectTrainee = (traineeId: string) => {
    router.push(`/admin/trainees/${traineeId}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-neutral-50">
            מתאמנים
          </h2>
          <p className="text-neutral-600 dark:text-neutral-400 mt-1">
            {loading ? "טוען..." : <>נמצאו {trainees.length} מתאמנים</>}
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <Card className="p-4">
        <div className="relative">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
          <input
            type="text"
            placeholder="חיפוש לפי שם או אימייל..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pr-10 pl-4 py-3 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-neutral-50 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 dark:focus:ring-emerald-400"
          />
        </div>
      </Card>

      {/* Error State */}
      {error && (
        <Card className="p-6 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800">
          <p className="text-red-600 dark:text-red-400 text-center">
            שגיאה בטעינת מתאמנים: {error.message}
          </p>
        </Card>
      )}

      {/* Loading State */}
      {loading && (
        <Card className="p-12 text-center">
          <div className="flex items-center justify-center gap-3">
            <div className="w-6 h-6 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-neutral-500 dark:text-neutral-400">
              טוען מתאמנים...
            </p>
          </div>
        </Card>
      )}

      {/* Trainees List */}
      {!loading && !error && (
        <div className="space-y-2">
          {trainees.length === 0 ? (
            <Card className="p-12 text-center">
              <p className="text-neutral-500 dark:text-neutral-400">
                {searchQuery
                  ? `לא נמצאו מתאמנים התואמים את "${searchQuery}"`
                  : "עדיין לא נרשמו מתאמנים"}
              </p>
            </Card>
          ) : (
            trainees.map((trainee) => (
              <Card
                key={trainee.id}
                onClick={() => handleSelectTrainee(trainee.id)}
                className="p-5 hover:shadow-md transition-all cursor-pointer group"
              >
                <div className="flex items-center justify-between gap-4">
                  {/* User Info */}
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center flex-shrink-0">
                      <User className="w-6 h-6 text-white" />
                    </div>

                    {/* Name and Email */}
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-lg text-neutral-900 dark:text-neutral-50 truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {trainee.full_name || trainee.email}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        <Mail className="w-4 h-4 text-neutral-400 flex-shrink-0" />
                        <p className="text-sm text-neutral-600 dark:text-neutral-400 truncate">
                          {trainee.email}
                        </p>
                      </div>
                      {trainee.phone && (
                        <p className="text-xs text-neutral-500 dark:text-neutral-500 mt-1">
                          {trainee.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Arrow */}
                  <ChevronRight className="w-5 h-5 text-neutral-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:translate-x-1 transition-all flex-shrink-0" />
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}

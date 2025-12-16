"use client";

export default function LoadingSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Title skeleton */}
      <div className="space-y-3">
        <div className="h-9 bg-neutral-200 dark:bg-neutral-800 rounded-lg w-48" />
        <div className="h-5 bg-neutral-200 dark:bg-neutral-800 rounded w-96 max-w-full" />
      </div>

      {/* Cards skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="bg-white dark:bg-neutral-900 rounded-lg shadow p-4 sm:p-6 border border-neutral-200 dark:border-neutral-800"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-neutral-200 dark:bg-neutral-800 rounded w-24" />
                <div className="h-8 bg-neutral-200 dark:bg-neutral-800 rounded w-12" />
              </div>
              <div className="w-12 h-12 bg-neutral-200 dark:bg-neutral-800 rounded-full flex-shrink-0" />
            </div>
          </div>
        ))}
      </div>

      {/* Content skeleton */}
      <div className="bg-white dark:bg-neutral-900 rounded-lg shadow p-4 sm:p-6 border border-neutral-200 dark:border-neutral-800 space-y-4">
        <div className="h-6 bg-neutral-200 dark:bg-neutral-800 rounded w-40" />
        <div className="space-y-3">
          <div className="h-20 bg-neutral-200 dark:bg-neutral-800 rounded-lg" />
          <div className="h-20 bg-neutral-200 dark:bg-neutral-800 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

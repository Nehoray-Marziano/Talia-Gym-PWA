"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Calendar, Users, Home } from "lucide-react";
import { ReactNode, useTransition, useEffect } from "react";
import { hebrew } from "@/lib/hebrew";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { LoadingBar } from "@/components/ui/loading-bar";
import { hapticLight } from "@/lib/haptics";
import { usePrefetch } from "@/hooks/usePrefetch";
import { Button } from "@/components/ui/button";
import { useUser } from "@/contexts/UserContext";

/**
 * Admin Layout Client Component
 *
 * Dedicated layout for the admin panel with header and bottom navigation
 * Now with instant feedback, haptics, and prefetching!
 * Protected route - only accessible by admin users
 */
export default function AdminLayoutClient({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { isAdmin, loading: userLoading } = useUser();
  const [isPending, startTransition] = useTransition();

  // All hooks must be called before any conditional returns
  // Aggressively prefetch admin routes on mount
  usePrefetch(["/admin", "/admin/trainees"]);

  // Redirect non-admin users to dashboard
  useEffect(() => {
    if (!userLoading && !isAdmin) {
      router.push("/dashboard");
    }
  }, [isAdmin, userLoading, router]);

  const navItems = [
    {
      href: "/admin",
      icon: Calendar,
      label: hebrew.admin.schedule,
      active: pathname === "/admin",
    },
    {
      href: "/admin/trainees",
      icon: Users,
      label: hebrew.admin.trainees,
      active: pathname.startsWith("/admin/trainees"),
    },
  ];

  // Show loading while checking admin status
  if (userLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-neutral-600 dark:text-neutral-400">טוען...</div>
      </div>
    );
  }

  // Don't render anything for non-admins (will redirect)
  if (!isAdmin) {
    return null;
  }

  const handleNavigation = (href: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (pathname === href) return;

    // Trigger haptic feedback
    hapticLight();

    startTransition(() => {
      router.push(href, { scroll: false });
    });
  };

  return (
    <>
      {/* Top Loading Bar for instant visual feedback */}
      <LoadingBar isLoading={isPending} />

      <div className="min-h-screen flex flex-col bg-neutral-50 dark:bg-neutral-950 pb-20 sm:pb-24">
        {/* Admin Header */}
        <header className="bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex items-center justify-between gap-4">
              <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 dark:text-neutral-50">
                {hebrew.admin.title}
              </h1>
              <Button
                variant="outline"
                onClick={(e) => {
                  e.preventDefault();
                  hapticLight();
                  startTransition(() => {
                    router.push("/dashboard");
                  });
                }}
                className="gap-2"
              >
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline">חזרה לדף הבית</span>
              </Button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-x-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {children}
          </div>
        </main>

        {/* Bottom Navigation Bar */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-xl border-t border-neutral-200 dark:border-neutral-800 shadow-lg z-50 safe-area-inset-bottom">
          <div className="w-full px-safe">
            <div className="flex justify-around items-center h-16 max-w-7xl mx-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={(e) => handleNavigation(item.href, e)}
                    prefetch={true}
                    className="block"
                  >
                    <motion.div
                      whileTap={{ scale: 0.92 }}
                      transition={{ duration: 0.05 }}
                      className={cn(
                        "flex flex-col items-center justify-center min-w-[72px] group transition-all duration-75 rounded-xl py-2 px-2",
                        item.active
                          ? "bg-emerald-50 dark:bg-emerald-900/20"
                          : "hover:bg-neutral-50 dark:hover:bg-neutral-800 active:bg-neutral-100 dark:active:bg-neutral-700",
                        isPending && !item.active && "opacity-60"
                      )}
                    >
                      <div className="relative">
                        {/* Active indicator dot */}
                        {item.active && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="absolute -top-1 -right-1 rtl:-left-1 rtl:right-auto w-2 h-2 bg-emerald-500 rounded-full animate-pulse"
                          />
                        )}
                        <Icon
                          className={cn(
                            "w-5 h-5 transition-all duration-100",
                            item.active
                              ? "text-emerald-600 dark:text-emerald-400 scale-110"
                              : "text-neutral-600 dark:text-neutral-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:scale-105"
                          )}
                        />
                      </div>
                      <span
                        className={cn(
                          "text-xs mt-1 font-medium transition-all duration-100 truncate max-w-[64px]",
                          item.active
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-neutral-600 dark:text-neutral-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400"
                        )}
                      >
                        {item.label}
                      </span>
                    </motion.div>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}

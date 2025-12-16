"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Calendar, User, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useTransition } from "react";
import { LoadingBar } from "@/components/ui/loading-bar";
import { hapticLight } from "@/lib/haptics";
import { usePrefetch } from "@/hooks/usePrefetch";
import { useUser } from "@/contexts/UserContext";

/**
 * Bottom Navigation Bar Component
 *
 * A sticky bottom navigation bar with icons and labels.
 * Highlights the active page and provides smooth transitions.
 * Perfect for mobile-first PWA design.
 * Hebrew-only interface.
 * Now with instant feedback, haptics, and prefetching!
 * Shows admin button only for admin users.
 */
export default function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { isAdmin, loading, role } = useUser();

  // Debug logging
  console.log(
    "BottomNav - loading:",
    loading,
    "role:",
    role,
    "isAdmin:",
    isAdmin
  );

  const baseNavItems = [
    {
      href: "/dashboard",
      icon: LayoutDashboard,
      label: "לוח בקרה",
      active: pathname === "/dashboard",
    },
    {
      href: "/bookings",
      icon: Calendar,
      label: "הזמנות",
      active: pathname === "/bookings",
    },
    {
      href: "/profile",
      icon: User,
      label: "פרופיל",
      active: pathname === "/profile",
    },
  ];

  // Add admin button only for admin users (and only after loading is complete)
  const navItems =
    !loading && isAdmin
      ? [
          ...baseNavItems,
          {
            href: "/admin",
            icon: ShieldCheck,
            label: "ניהול",
            active: pathname.startsWith("/admin"),
          },
        ]
      : baseNavItems;

  console.log(
    "BottomNav - navItems count:",
    navItems.length,
    "should be 3 for trainee, 4 for admin"
  );

  // Aggressively prefetch all routes on mount (including admin if user is admin)
  usePrefetch(
    !loading && isAdmin
      ? ["/dashboard", "/bookings", "/profile", "/admin"]
      : ["/dashboard", "/bookings", "/profile"]
  );

  const handleNavigation = (href: string, e: React.MouseEvent) => {
    e.preventDefault();
    if (pathname === href) return;

    // Trigger haptic feedback for native feel
    hapticLight();

    // Use startTransition for non-blocking navigation with instant visual feedback
    startTransition(() => {
      router.push(href, { scroll: false });
    });
  };

  return (
    <>
      {/* Top Loading Bar for instant visual feedback */}
      <LoadingBar isLoading={isPending} />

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
                        "text-[10px] font-medium mt-1 transition-colors duration-100 whitespace-nowrap",
                        item.active
                          ? "text-emerald-600 dark:text-emerald-400 font-semibold"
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

        {/* Safe area spacer for devices with home indicator */}
        <div className="h-[env(safe-area-inset-bottom)] bg-white/95 dark:bg-neutral-900/95" />
      </nav>
    </>
  );
}

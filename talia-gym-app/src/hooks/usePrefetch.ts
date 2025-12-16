import { useRouter } from "next/navigation";
import { useEffect, useCallback } from "react";

/**
 * Aggressive Prefetch Hook
 *
 * Aggressively prefetches routes for instant navigation.
 * Prefetches on component mount and provides manual prefetch function.
 */
export function usePrefetch(routes: string[]) {
  const router = useRouter();

  useEffect(() => {
    // Prefetch all routes on mount
    routes.forEach((route) => {
      router.prefetch(route);
    });
  }, [routes, router]);

  const prefetchRoute = useCallback(
    (route: string) => {
      router.prefetch(route);
    },
    [router]
  );

  return { prefetchRoute };
}

/**
 * Prefetch on Interaction Hook
 *
 * Prefetches a route when user hovers/touches an element
 * Provides event handlers for onMouseEnter and onTouchStart
 */
export function usePrefetchOnInteraction(route: string) {
  const router = useRouter();

  const handleInteraction = useCallback(() => {
    router.prefetch(route);
  }, [route, router]);

  return {
    onMouseEnter: handleInteraction,
    onTouchStart: handleInteraction,
  };
}

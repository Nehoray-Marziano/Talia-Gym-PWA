import { useRouter } from "next/navigation";
import { useCallback, MouseEvent } from "react";
import { hapticLight } from "@/lib/haptics";

/**
 * Instant Navigation Hook
 *
 * Provides instant navigation with haptic feedback for native-like feel.
 * Use this for any button or link that navigates to a new page.
 *
 * @param href - The destination path
 * @returns Navigation handler function
 *
 * @example
 * const handleNavigate = useInstantNavigation("/dashboard");
 * <button onClick={handleNavigate}>Go to Dashboard</button>
 */
export function useInstantNavigation(href: string) {
  const router = useRouter();

  const navigate = useCallback(
    (e?: MouseEvent) => {
      if (e) {
        e.preventDefault();
      }

      // Trigger haptic feedback for native feel
      hapticLight();

      // Navigate immediately
      router.push(href);
    },
    [href, router]
  );

  return navigate;
}

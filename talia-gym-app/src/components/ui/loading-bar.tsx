"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

interface LoadingBarProps {
  isLoading: boolean;
}

/**
 * Loading Bar Component
 *
 * Shows an instant animated progress bar at the top of the screen
 * to provide visual feedback during navigation/loading states.
 * Mimics native app loading behavior for a smoother UX.
 */
export function LoadingBar({ isLoading }: LoadingBarProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (isLoading) {
      // Start instantly at 20% to show immediate feedback
      setProgress(20);

      // Quick progression to 60% within 100ms
      const timer1 = setTimeout(() => setProgress(60), 100);

      // Slower progression to 80% to feel natural
      const timer2 = setTimeout(() => setProgress(80), 300);

      // Final push to 95% - never reach 100% until actually complete
      const timer3 = setTimeout(() => setProgress(95), 600);

      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
        clearTimeout(timer3);
      };
    } else {
      // When loading completes, jump to 100% then fade out
      setProgress(100);

      // Reset after animation completes
      const timer = setTimeout(() => {
        setProgress(0);
      }, 400);

      return () => clearTimeout(timer);
    }
  }, [isLoading]);

  return (
    <AnimatePresence>
      {(isLoading || progress === 100) && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed top-0 left-0 right-0 z-[9999] h-1 bg-neutral-200/20 dark:bg-neutral-800/20"
        >
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: `${progress}%` }}
            transition={{
              duration: progress === 100 ? 0.2 : 0.3,
              ease: progress === 100 ? "easeOut" : "easeInOut",
            }}
            className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 shadow-lg shadow-emerald-500/50"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

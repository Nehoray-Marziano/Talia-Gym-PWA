"use client";

import { motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { ReactNode, useRef, useEffect } from "react";

// Define tab order for directional animations
const TAB_ORDER = ["/dashboard", "/bookings", "/profile"];

function getTabIndex(path: string): number {
  return TAB_ORDER.indexOf(path);
}

export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prevPathnameRef = useRef(pathname);

  // Calculate direction DURING render (not in useEffect) to avoid race conditions
  const prevIndex = getTabIndex(prevPathnameRef.current);
  const currentIndex = getTabIndex(pathname);

  let direction = 0;
  if (prevIndex !== -1 && currentIndex !== -1) {
    // Moving to a higher index (right) should slide FROM left
    // Moving to a lower index (left) should slide FROM right
    direction = currentIndex > prevIndex ? -1 : 1;
  }

  // Update ref after calculating direction
  useEffect(() => {
    prevPathnameRef.current = pathname;
  }, [pathname]);

  const slideDistance = 50; // Reduced for snappier feel

  return (
    <motion.div
      key={pathname}
      initial={{
        x: direction > 0 ? slideDistance : direction < 0 ? -slideDistance : 0,
        opacity: 0,
      }}
      animate={{
        x: 0,
        opacity: 1,
      }}
      transition={{
        duration: 0.15, // Reduced from 0.25s to 0.15s for instant feel
        ease: [0.16, 1, 0.3, 1], // Snappier easing curve
      }}
      className="w-full"
    >
      {children}
    </motion.div>
  );
}

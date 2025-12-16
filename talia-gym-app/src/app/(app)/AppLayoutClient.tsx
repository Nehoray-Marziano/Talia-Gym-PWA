"use client";

import { ReactNode } from "react";
import { UserProvider } from "@/contexts/UserContext";
import PageTransition from "@/components/transitions/PageTransition";
import BottomNav from "@/components/navigation/BottomNav";

export default function AppLayoutClient({ children }: { children: ReactNode }) {
  return (
    <UserProvider>
      <div className="min-h-screen flex flex-col pb-20 sm:pb-24">
        {/* Main Content Area */}
        <main className="flex-1 bg-neutral-50 dark:bg-neutral-950 px-4 py-6 sm:py-8 sm:px-6 lg:px-8 overflow-x-hidden">
          <div className="max-w-7xl mx-auto w-full">
            <PageTransition>{children}</PageTransition>
          </div>
        </main>

        {/* Sticky Bottom Navigation Bar */}
        <BottomNav />
      </div>
    </UserProvider>
  );
}

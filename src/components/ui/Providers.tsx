"use client";

import { MotionConfig } from "motion/react";
import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { Toaster } from "./Toaster";
import { BagDrawer } from "@/components/store/BagDrawer";
import { QuickView } from "@/components/store/QuickView";
import { DemoPanel } from "@/components/layout/DemoPanel";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    useStore.persist.rehydrate();
  }, []);
  return (
    <MotionConfig reducedMotion="user">
      {children}
      <BagDrawer />
      <QuickView />
      <Toaster />
      <DemoPanel />
    </MotionConfig>
  );
}

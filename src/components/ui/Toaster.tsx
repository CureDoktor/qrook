"use client";

import { AnimatePresence, motion } from "motion/react";
import { Check, X, AlertCircle } from "lucide-react";
import { useStore } from "@/lib/store";
import { DUR, EASE, EASE_OUT } from "./motion";

export function Toaster() {
  const toasts = useStore((s) => s.toasts);
  const dismiss = useStore((s) => s.dismissToast);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-[90] flex flex-col items-center gap-2 px-4">
      <AnimatePresence initial={false} mode="popLayout">
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            // Sonner-style: enters from its own height below, 400ms plain `ease`; interruptible (no keyframes).
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0, transition: { duration: DUR.toast, ease: EASE } }}
            exit={{ opacity: 0, y: "40%", scale: 0.97, transition: { duration: 0.2, ease: EASE_OUT } }}
            transition={{ layout: { duration: DUR.toast, ease: EASE } }}
            className="pointer-events-auto flex w-full max-w-sm items-start gap-3 border border-[#2a2a2a] bg-[#141414] px-4 py-3.5 shadow-[0_18px_50px_rgba(0,0,0,.5)]"
          >
            <span className="mt-0.5 shrink-0">
              {t.tone === "error" ? <AlertCircle size={15} className="text-bad" /> : <Check size={15} className="text-champagne" />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] text-ivory">{t.title}</p>
              {t.body && <p className="mt-0.5 text-[12px] leading-relaxed text-silver">{t.body}</p>}
            </div>
            <button aria-label="Dismiss" onClick={() => dismiss(t.id)} className="text-muted transition-colors hover:text-ivory">
              <X size={14} />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

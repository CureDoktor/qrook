"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { DEMO_IDENTITIES } from "@/components/store/HomeView";
import { PublicIdentity } from "./PublicIdentity";
import { EASE_OUT } from "@/components/ui/motion";
import { cn } from "@/lib/utils";
import { DEMO_CODES } from "@/lib/seed";

export function ExperienceDemo() {
  const sp = useSearchParams();
  const router = useRouter();
  const type = (sp.get("type") ?? "personal") as keyof typeof DEMO_IDENTITIES;
  const id = DEMO_IDENTITIES[type] ?? DEMO_IDENTITIES.personal;
  return (
    <div className="min-h-dvh bg-[#090909]">
      <div className="sticky top-0 z-10 border-b border-[#1f1f1f] bg-[#0d0d0d]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[520px] items-center gap-3 px-4 py-2.5">
          <Link href="/" aria-label="Back to QROOK" className="p-1 text-silver hover:text-ivory"><ArrowLeft size={15} /></Link>
          <span className="text-[9px] uppercase tracking-[0.22em] text-champagne">Demo scan</span>
          <div className="no-scrollbar ml-auto flex gap-1 overflow-x-auto">
            {Object.keys(DEMO_IDENTITIES).map((k) => (
              <button key={k} onClick={() => router.replace(`/experience/demo?type=${k}`, { scroll: false })} className={cn("shrink-0 px-2.5 py-1 text-[10px] capitalize transition-colors", k === type ? "bg-ivory text-obsidian" : "text-silver hover:text-ivory")}>
                {k}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-[520px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={type} initial={{ opacity: 0, filter: "blur(6px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(6px)" }} transition={{ duration: 0.3, ease: EASE_OUT }} className="min-h-[calc(100dvh-45px)]">
            <PublicIdentity identity={id} productLabel="Demonstration page · links open external sites" />
          </motion.div>
        </AnimatePresence>
        <div className="border-t border-[#1f1f1f] px-6 py-8">
          <p className="text-[9.5px] uppercase tracking-[0.22em] text-muted">Prototype · live demo garments</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {(Object.entries(DEMO_CODES) as [string, string][]).map(([k, c]) => (
              <Link key={k} href={`/s/${c}`} className="border border-[#2a2a2a] px-2.5 py-1 text-[11px] capitalize text-silver hover:text-ivory">
                {k} state
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

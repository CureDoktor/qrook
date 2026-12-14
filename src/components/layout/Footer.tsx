"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Lockup, QSymbol } from "@/components/brand/Symbol";
import { useStore } from "@/lib/store";
import { EASE_OUT } from "@/components/ui/motion";

const COLS = [
  { title: "Shop", links: [["Men", "/shop/men"], ["Women", "/shop/women"], ["Collection 001", "/collections/original"], ["Gifts", "/gifts"]] },
  { title: "Discover", links: [["How it works", "/how-it-works"], ["Craftsmanship", "/craftsmanship"], ["Our story", "/about"], ["QROOK Teams", "/teams"]] },
  { title: "Customer care", links: [["Contact", "/contact"], ["FAQs", "/faq"], ["Shipping", "/shipping"], ["Returns", "/returns"], ["Size guide", "/size-guide"], ["Care instructions", "/care"]] },
  { title: "Legal", links: [["Privacy", "/privacy"], ["Terms", "/terms"], ["Cookies", "/cookies"]] },
];

export function Footer() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const subscribe = useStore((s) => s.subscribe);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setState("error");
    setState("loading");
    setTimeout(() => {
      subscribe(email);
      setState("done");
    }, 700);
  };
  return (
    <footer className="border-t border-[#1c1c1c] bg-obsidian pt-20">
      <div className="wrap grid gap-16 lg:grid-cols-[1.1fr_2fr]">
        <div>
          <Lockup size={22} />
          <p className="display mt-10 max-w-sm text-3xl leading-tight text-ivory">Private previews of new collections, before anyone else.</p>
          <form onSubmit={submit} className="mt-8 max-w-sm" noValidate>
            <label htmlFor="nl" className="label">
              Email address
            </label>
            <AnimatePresence mode="wait" initial={false}>
              {state === "done" ? (
                <motion.p key="done" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE_OUT }} className="border-b border-champagne py-3 text-sm text-ivory">
                  Thank you. You are on the list.
                </motion.p>
              ) : (
                <motion.div key="form" exit={{ opacity: 0 }} className="flex items-center border-b border-[#333] focus-within:border-champagne">
                  <input id="nl" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setState("idle"); }} placeholder="you@example.com" className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-[#555]" />
                  <button aria-label="Subscribe" className="p-2 text-silver transition-colors hover:text-ivory" disabled={state === "loading"}>
                    {state === "loading" ? <QSymbol size={13} className="animate-pulse" /> : <ArrowRight size={15} />}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
            {state === "error" && <p className="mt-2 text-[12px] text-bad">Enter a valid email address.</p>}
            <p className="mt-3 text-[11px] text-muted">Prototype: no email is sent.</p>
          </form>
        </div>
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-4">
          {COLS.map((c) => (
            <div key={c.title}>
              <p className="eyebrow mb-5">{c.title}</p>
              <ul className="space-y-3">
                {c.links.map(([l, h]) => (
                  <li key={h}>
                    <Link href={h} className="link-underline text-[13px] text-ivory/85">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="wrap mt-24 flex flex-col items-start justify-between gap-4 border-t border-[#1c1c1c] py-8 text-[11px] text-muted sm:flex-row sm:items-center">
        <span className="uppercase tracking-[0.22em]">© 2026 QROOK. Wear your identity.</span>
        <span>Frontend prototype for the founding team. Concept imagery, simulated commerce and data.</span>
      </div>
    </footer>
  );
}

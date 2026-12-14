"use client";

import { AnimatePresence, motion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { FlaskConical, X, ArrowUpRight, RotateCcw } from "lucide-react";
import { useStore } from "@/lib/store";
import { DEMO_CODES, DEMO_WORKSPACE_ID } from "@/lib/seed";
import { EASE_OUT } from "@/components/ui/motion";
import { ConfirmDialog } from "@/components/ui/Modal";
import type { BagUnitConfig } from "@/lib/types";

export function DemoPanel() {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const dash = /^\/(account|workspace|admin)/.test(pathname ?? "");
  const s = useStore();

  const go = (href: string, fn?: () => void) => {
    fn?.();
    setOpen(false);
    router.push(href);
  };

  const multi = () => {
    s.clearBag();
    const shared: BagUnitConfig = {
      ownership: "personal",
      identityMode: "new",
      draft: { displayName: "Jordan Vale", bio: "Founder. Evenings in Milan.", primaryUrl: "https://instagram.com/jordanvale", primaryLabel: "Connect on Instagram", theme: "obsidian", template: "personal", accent: "#B9A17A" },
    };
    useStore.setState((st) => ({
      bag: [
        { id: "bag_demo1", productSlug: "aurum", size: "M", qty: 2, units: [shared, { ownership: "personal", identityMode: "same", sameAsKey: "bag_demo1:0" }] },
        {
          id: "bag_demo2",
          productSlug: "sterling",
          size: "M",
          qty: 1,
          units: [{ ownership: "personal", identityMode: "new", draft: { displayName: "Jordan Vale", bio: "Brand strategist", primaryUrl: "https://linkedin.com/in/jordanvale", primaryLabel: "Connect on LinkedIn", theme: "carbon", template: "professional", accent: "#C1C5CB" } }],
        },
        {
          id: "bag_demo3",
          productSlug: "rouge",
          size: "S",
          qty: 1,
          units: [{ ownership: "gift", identityMode: "later", gift: { recipientName: "Elena", message: "For every room you walk into.", presentation: "atelier" } }],
        },
        {
          id: "bag_demo4",
          productSlug: "ember",
          size: "L",
          qty: 1,
          units: [{ ownership: "gift", identityMode: "later", gift: { recipientName: "Marco", message: "Happy birthday, brother.", presentation: "signature" } }],
        },
      ],
      bagOpen: false,
      session: st.session,
    }));
  };

  const items: { label: string; note: string; run: () => void }[] = [
    { label: "Browse collection", note: "Collection 001", run: () => go("/shop") },
    { label: "Test personal purchase", note: "Journey A, from Aurum", run: () => go("/product/aurum") },
    { label: "Test multiple-product purchase", note: "5 garments, shared and gift", run: () => go("/bag", multi) },
    { label: "Test gift purchase", note: "Studio in gift mode", run: () => go("/customize?product=blush&for=gift") },
    { label: "Test gift activation", note: "Sample code provided", run: () => go("/activate") },
    { label: "Open personal dashboard", note: "Signs in as Nikola", run: () => go("/account", s.loginDemo) },
    { label: "Open public QR experience", note: `/s/${DEMO_CODES.personal}`, run: () => go(`/s/${DEMO_CODES.personal}`) },
    { label: "Open company workspace", note: "Studio North", run: () => go(`/workspace/${DEMO_WORKSPACE_ID}`, () => { s.loginDemo(); s.switchWorkspace(DEMO_WORKSPACE_ID); }) },
    { label: "Open internal admin", note: "QROOK Operations", run: () => go("/admin") },
  ];

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Prototype demo panel"
        aria-expanded={open}
        className={`fixed z-[70] flex h-9 ${dash ? "bottom-[76px] right-4 lg:bottom-4" : "bottom-4 left-4"}`+"  items-center gap-2 border border-[#2a2a2a] bg-[#0f0f0f]/90 px-3 text-[9.5px] uppercase tracking-[0.2em] text-silver backdrop-blur transition-[color,transform] duration-150 hover:text-ivory active:scale-[0.97]"}
      >
        <FlaskConical size={12} /> Prototype
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Prototype demo panel"
            initial={{ opacity: 0, scale: 0.96, y: 8, filter: "blur(4px)" }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.22, ease: EASE_OUT } }}
            exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.14 } }}
            style={{ transformOrigin: dash ? "bottom right" : "bottom left" }}
            className={`fixed z-[70] ${dash ? "bottom-[124px] right-4 lg:bottom-16" : "bottom-16 left-4"}`+"  max-h-[75dvh] w-[min(360px,calc(100vw-32px))] overflow-y-auto border border-[#2a2a2a] bg-[#0f0f0f] shadow-[0_30px_80px_rgba(0,0,0,.6)]"}
          >
            <div className="flex items-start justify-between border-b border-[#222] p-4">
              <div>
                <p className="text-[9.5px] uppercase tracking-[0.24em] text-champagne">Prototype only</p>
                <p className="mt-1 text-[13px] text-ivory">Demo shortcuts for the founding team</p>
                <p className="mt-1 text-[11px] text-muted">Not part of the proposed customer experience.</p>
              </div>
              <button aria-label="Close" onClick={() => setOpen(false)} className="p-1 text-silver hover:text-ivory">
                <X size={14} />
              </button>
            </div>
            <ul className="p-1.5">
              {items.map((it) => (
                <li key={it.label}>
                  <button onClick={it.run} className="group flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors hover:bg-[#191919]">
                    <span>
                      <span className="block text-[13px] text-ivory">{it.label}</span>
                      <span className="block text-[11px] text-muted">{it.note}</span>
                    </span>
                    <ArrowUpRight size={13} className="text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ivory" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="border-t border-[#222] p-4">
              <p className="mb-2 text-[9.5px] uppercase tracking-[0.24em] text-muted">Public page states</p>
              <div className="flex flex-wrap gap-1.5">
                {(Object.entries(DEMO_CODES) as [string, string][]).map(([k, c]) => (
                  <button key={k} onClick={() => go(`/s/${c}`)} className="border border-[#2a2a2a] px-2 py-1 text-[10.5px] capitalize text-silver transition-colors hover:border-[#555] hover:text-ivory">
                    {k}
                  </button>
                ))}
              </div>
            </div>
            <div className="border-t border-[#222] p-3">
              <button onClick={() => setConfirm(true)} className="flex w-full items-center justify-center gap-2 py-2 text-[10.5px] uppercase tracking-[0.2em] text-silver transition-colors hover:text-bad">
                <RotateCcw size={12} /> Reset prototype data
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Reset prototype data?"
        body="This restores every account, garment, identity, order and the shopping bag to the original demo state stored in this browser."
        confirmLabel="Reset"
        tone="danger"
        onConfirm={() => {
          s.reset();
          s.toast({ title: "Prototype data restored", body: "All demo accounts and garments are back to their initial state." });
          setOpen(false);
          router.push("/");
        }}
      />
    </>
  );
}

"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus, Minus } from "lucide-react";
import { EASE_OUT } from "@/components/ui/motion";

const QA: [string, string][] = [
  ["What happens when someone scans my QROOK?", "They arrive at your QROOK page: a refined, branded page with your name, introduction and the destination you choose, such as Instagram, LinkedIn, a portfolio or a company website. The destination is always clearly shown before they leave QROOK."],
  ["Can I change where my garment leads?", "Yes, at any time and as often as you like, from My QROOK. The physical code on the garment never changes."],
  ["Can several garments share one identity?", "Yes. Connect any number of garments to one identity. Editing that identity updates every connected garment instantly."],
  ["Do I need an account to buy?", "No. Checkout works as a guest. After purchase, a magic link to your email adds personal garments to My QROOK."],
  ["How do gifts work?", "Mark any garment as a gift. The recipient finds a private activation card in the box, claims the garment with that code and creates their own identity. The buyer never controls the recipient's page."],
  ["Does the QR code prove my garment is authentic?", "No. A QR code alone cannot prove that a garment is genuine. QROOK registers every garment with its own serial number and ownership record; physical authenticity is a separate matter."],
  ["What does QROOK count as a visit?", "Not every page request. Valid visits exclude obvious bots, rapid repeats and identifiable owner visits. Estimated unique visitors are an estimate, not a guaranteed count of distinct people. QROOK cannot reliably tell a physical scan apart from someone opening a copied link."],
  ["How durable is the QR decoration?", "QROOK is targeting exceptional wash durability, potentially up to 100 cycles, subject to physical product validation. Follow the care instructions to keep it at its best."],
  ["Can I pause my page?", "Yes. Pausing shows a discreet “temporarily unavailable” page until you resume."],
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mt-16 max-w-3xl border-t border-[#1f1f1f]">
      {QA.map(([q, a], i) => (
        <div key={q} className="border-b border-[#1f1f1f]">
          <button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-6 py-6 text-left text-[16px]">
            {q}
            {open === i ? <Minus size={14} className="shrink-0" /> : <Plus size={14} className="shrink-0" />}
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE_OUT }} className="overflow-hidden">
                <p className="max-w-2xl pb-6 text-[14px] leading-relaxed text-silver">{a}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

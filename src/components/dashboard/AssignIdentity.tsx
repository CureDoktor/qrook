"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import type { Identity } from "@/lib/types";
import { cn } from "@/lib/utils";
import { TEMPLATES } from "@/lib/catalog";

export function AssignIdentity({ open, onClose, identities, current, count, onAssign, createHref }: { open: boolean; onClose: () => void; identities: Identity[]; current?: string | null; count: number; onAssign: (id: string | null) => void; createHref: string }) {
  const [sel, setSel] = useState<string | null | undefined>(undefined);
  const value = sel === undefined ? current ?? null : sel;
  return (
    <Modal open={open} onClose={() => { setSel(undefined); onClose(); }} title={count > 1 ? `Assign ${count} garments` : "Change identity"}>
      <p className="-mt-3 mb-5 text-[13px] text-silver">The public code never changes. Visitors will see the selected identity immediately.</p>
      <div className="max-h-[50dvh] space-y-2 overflow-y-auto">
        {identities.map((i) => (
          <button key={i.id} onClick={() => setSel(i.id)} className={cn("flex w-full items-center justify-between border px-4 py-3 text-left transition-colors", value === i.id ? "border-champagne" : "border-[#252525] hover:border-[#444]")}>
            <span className="min-w-0">
              <span className="block text-[14px]">{i.name}</span>
              <span className="block truncate text-[12px] text-muted">{TEMPLATES[i.template].label} · {i.displayName || "—"} · {i.primaryLabel}</span>
            </span>
            {value === i.id && <Check size={15} className="shrink-0 text-champagne" />}
          </button>
        ))}
        <button onClick={() => setSel(null)} className={cn("flex w-full items-center justify-between border px-4 py-3 text-left text-[14px] transition-colors", value === null ? "border-champagne" : "border-[#252525] hover:border-[#444]")}>
          Disconnect · show “A new identity awaits”
          {value === null && <Check size={15} className="text-champagne" />}
        </button>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <Link href={createHref} className="text-[12px] text-silver underline underline-offset-4 hover:text-ivory">Create a new identity</Link>
        <button className="btn btn-primary btn-sm" onClick={() => { onAssign(value); setSel(undefined); onClose(); }}>
          Apply
        </button>
      </div>
    </Modal>
  );
}

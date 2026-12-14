"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/lib/store";
import { getProduct } from "@/lib/catalog";
import { Modal } from "@/components/ui/Modal";
import { Garment } from "@/components/brand/Garment";
import { SizeSelector, Swatch } from "@/components/ui/bits";
import type { Size } from "@/lib/types";
import { eur } from "@/lib/utils";

export function QuickView() {
  const slug = useStore((s) => s.quickView);
  const close = useStore((s) => s.setQuickView);
  const add = useStore((s) => s.addToBag);
  const [size, setSize] = useState<Size | null>(null);
  const [err, setErr] = useState(false);
  const p = slug ? getProduct(slug) : null;
  return (
    <Modal open={!!p} onClose={() => { close(null); setSize(null); setErr(false); }} wide title={undefined}>
      {p && (
        <div className="grid gap-8 md:grid-cols-2">
          <div className="grid grid-cols-2 gap-1">
            <Garment product={p} view="front" className="w-full" />
            <Garment product={p} view="back" className="w-full" />
          </div>
          <div className="flex flex-col">
            <p className="eyebrow">Collection 001 / The Original</p>
            <h2 className="display mt-3 text-4xl">{p.name}</h2>
            <p className="tabular mt-2 text-sm">{eur(p.price)}</p>
            <p className="mt-4 flex items-center gap-2 text-[13px] text-silver">
              <Swatch garment={p.garment} qr={p.qrColor} /> {p.qrLabel} QR on {p.garmentLabel.toLowerCase()}
            </p>
            <p className="mt-5 text-[14px] leading-relaxed text-silver">{p.description}</p>
            <div className="mt-6">
              <p className="label">Size</p>
              <SizeSelector value={size} onChange={(s) => { setSize(s); setErr(false); }} stock={p.stock} compact />
              {err && <p className="mt-2 text-[12px] text-bad">Select a size to continue.</p>}
            </div>
            <div className="mt-6 grid gap-2">
              <button
                className="btn btn-primary"
                onClick={() => {
                  if (!size) return setErr(true);
                  add(p.slug, size, 1);
                  close(null);
                  setSize(null);
                }}
              >
                Add to bag
              </button>
              <Link href={`/product/${p.slug}`} onClick={() => close(null)} className="btn btn-ghost">
                View full details
              </Link>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

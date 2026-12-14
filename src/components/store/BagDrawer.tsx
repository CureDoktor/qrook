"use client";

import Link from "next/link";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import { X } from "lucide-react";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useStore, bagTotals } from "@/lib/store";
import { getProduct } from "@/lib/catalog";
import { Garment } from "@/components/brand/Garment";
import { QuantitySelector } from "@/components/ui/bits";
import { DUR, EASE_DRAWER, EASE_OUT, shouldDismiss } from "@/components/ui/motion";
import { eur } from "@/lib/utils";
import { unitSummary } from "./bagUtils";
import { QSymbol } from "@/components/brand/Symbol";

export function BagDrawer() {
  const open = useStore((s) => s.bagOpen);
  const setOpen = useStore((s) => s.setBagOpen);
  const drag = useDragControls();
  const bag = useStore((s) => s.bag);
  const setQty = useStore((s) => s.setBagQty);
  const remove = useStore((s) => s.removeFromBag);
  const pathname = usePathname();
  const t = bagTotals(bag);

  useEffect(() => {
    if (useStore.getState().bagOpen) setOpen(false);
  }, [pathname, setOpen]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[75]">
          <motion.div className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: DUR.drawer, ease: EASE_DRAWER } }} exit={{ opacity: 0, transition: { duration: 0.3, ease: EASE_DRAWER } }} onClick={() => setOpen(false)} />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            initial={{ x: "100%" }}
            animate={{ x: 0, transition: { duration: DUR.drawer, ease: EASE_DRAWER } }}
            exit={{ x: "100%", transition: { duration: 0.3, ease: EASE_DRAWER } }}
            drag="x"
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0.04, right: 1 }}
            onDragEnd={(_, info) => { if (shouldDismiss(info.offset.x, info.velocity.x, 460)) setOpen(false); }}
            className="absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col border-l border-[#222] bg-[#0d0d0d]"
          >
            <div onPointerDown={(e) => { if (e.pointerType !== "mouse") drag.start(e); }} className="flex touch-pan-y items-center justify-between border-b border-[#1f1f1f] px-6 py-5">
              <p className="text-[11px] uppercase tracking-[0.24em]">
                Shopping bag <span className="text-silver">({t.units})</span>
              </p>
              <button aria-label="Close bag" onClick={() => setOpen(false)} className="-mr-2 p-2 text-silver hover:text-ivory">
                <X size={16} />
              </button>
            </div>
            {bag.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <QSymbol size={30} color="#333" />
                <p className="display mt-6 text-3xl">Your bag is empty.</p>
                <p className="mt-2 text-sm text-silver">Collection 001 is waiting for you.</p>
                <Link href="/shop" className="btn btn-ghost mt-8">
                  Explore the collection
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-[#1c1c1c] overflow-y-auto px-6">
                  <AnimatePresence initial={false}>
                    {bag.map((b, idx) => {
                      const p = getProduct(b.productSlug)!;
                      const gifts = b.units.filter((u) => u.ownership === "gift").length;
                      const s = unitSummary(b.units[0], bag);
                      return (
                        <motion.li
                          key={b.id}
                          layout
                          initial={{ opacity: 0, x: 24 }}
                          animate={{ opacity: 1, x: 0, transition: { delay: 0.12, duration: 0.3, ease: EASE_OUT } }}
                          exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0, transition: { duration: 0.24, ease: EASE_OUT } }}
                          className="flex gap-4 py-5"
                        >
                          <Link href={`/product/${p.slug}`} className="w-[92px] shrink-0">
                            <Garment product={p} view="back" className="w-full" />
                          </Link>
                          <div className="flex min-w-0 flex-1 flex-col">
                            <div className="flex justify-between gap-2">
                              <p className="text-[14px]">{p.name}</p>
                              <p className="tabular text-[13px]">{eur(p.price * b.qty)}</p>
                            </div>
                            <p className="mt-1 text-[12px] text-silver">
                              Size {b.size} · {p.qrLabel} QR
                            </p>
                            <p className="mt-1 text-[12px] text-silver">
                              {b.qty > 1 ? `${b.qty - gifts} personal · ${gifts} gift` : `${s.ownership} · ${s.identity}`}
                            </p>
                            <div className="mt-auto flex items-center justify-between pt-3">
                              <QuantitySelector small value={b.qty} onChange={(n) => setQty(b.id, n)} />
                              <button onClick={() => remove(b.id)} className="text-[11px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-ivory">
                                Remove
                              </button>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
                <div className="border-t border-[#1f1f1f] px-6 py-6">
                  {t.bundle && (
                    <div className="mb-2 flex justify-between text-[13px] text-champagne">
                      <span>{t.bundle.label}</span>
                      <span className="tabular">−{eur(t.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[14px]">
                    <span>Subtotal</span>
                    <span className="tabular">{eur(t.total)}</span>
                  </div>
                  <p className="mt-1 text-[12px] text-muted">Shipping calculated at checkout. No account required.</p>
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    <Link href="/bag" className="btn btn-ghost">
                      View bag
                    </Link>
                    <Link href="/checkout" className="btn btn-primary">
                      Checkout
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

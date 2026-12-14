"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { SlidersHorizontal, X } from "lucide-react";
import { PRODUCTS } from "@/lib/catalog";
import { SIZES, type Size } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { EmptyState, Swatch } from "@/components/ui/bits";
import { EASE_DRAWER, EASE_OUT } from "@/components/ui/motion";
import { cn } from "@/lib/utils";
import { useStore } from "@/lib/store";

type Sort = "featured" | "price-asc" | "price-desc" | "name";

interface Filters {
  gender: "all" | "men" | "women";
  garment: string[];
  qr: string[];
  fit: string[];
  size: Size[];
  inStock: boolean;
  wishlist: boolean;
}

const empty = (gender: Filters["gender"]): Filters => ({ gender, garment: [], qr: [], fit: [], size: [], inStock: false, wishlist: false });

export function ShopView({ gender = "all", title, eyebrow, intro }: { gender?: "all" | "men" | "women"; title: string; eyebrow: string; intro?: string }) {
  const [f, setF] = useState<Filters>(empty(gender));
  const [sort, setSort] = useState<Sort>("featured");
  const [open, setOpen] = useState(false);
  const wishlist = useStore((s) => s.wishlist);

  const list = useMemo(() => {
    const r = PRODUCTS.filter(
      (p) =>
        (f.gender === "all" || p.gender === f.gender) &&
        (!f.garment.length || f.garment.includes(p.garment)) &&
        (!f.qr.length || f.qr.includes(p.slug)) &&
        (!f.fit.length || f.fit.includes(p.fit)) &&
        (!f.size.length || f.size.some((s) => p.stock[s] > 0)) &&
        (!f.inStock || Object.values(p.stock).some((v) => v > 0)) &&
        (!f.wishlist || wishlist.includes(p.slug))
    );
    return [...r].sort((a, b) =>
      sort === "name" ? a.name.localeCompare(b.name) : sort === "price-asc" ? a.price - b.price || a.featured - b.featured : sort === "price-desc" ? b.price - a.price || a.featured - b.featured : a.featured - b.featured
    );
  }, [f, sort, wishlist]);

  const toggle = <K extends "garment" | "qr" | "fit" | "size">(k: K, v: Filters[K][number]) =>
    setF((x) => ({ ...x, [k]: (x[k] as string[]).includes(v as string) ? (x[k] as string[]).filter((y) => y !== v) : [...(x[k] as string[]), v] }));

  const chips: { label: string; clear: () => void }[] = [
    ...f.garment.map((g) => ({ label: g === "black" ? "Black garment" : "White garment", clear: () => toggle("garment", g) })),
    ...f.qr.map((q) => ({ label: `${PRODUCTS.find((p) => p.slug === q)?.qrLabel} QR`, clear: () => toggle("qr", q) })),
    ...f.fit.map((q) => ({ label: `${q} fit`, clear: () => toggle("fit", q) })),
    ...f.size.map((q) => ({ label: `Size ${q}`, clear: () => toggle("size", q) })),
    ...(f.inStock ? [{ label: "In stock", clear: () => setF((x) => ({ ...x, inStock: false })) }] : []),
    ...(f.wishlist ? [{ label: "Wishlist", clear: () => setF((x) => ({ ...x, wishlist: false })) }] : []),
  ];
  const visibleProducts = PRODUCTS.filter((p) => f.gender === "all" || p.gender === f.gender);

  return (
    <div className="pt-28 md:pt-36">
      <div className="wrap">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: EASE_OUT }}>
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="display mt-4 text-5xl md:text-7xl">{title}</h1>
          {intro && <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-silver">{intro}</p>}
        </motion.div>
        <div className="sticky top-16 z-20 -mx-5 mt-12 flex items-center justify-between gap-4 border-y border-[#1c1c1c] bg-obsidian/95 px-5 py-3 backdrop-blur md:top-[72px] md:-mx-10 md:px-10 xl:-mx-16 xl:px-16">
          <div className="flex items-center gap-4">
            <button onClick={() => setOpen(true)} className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em]">
              <SlidersHorizontal size={14} strokeWidth={1.4} /> Filter
              {chips.length > 0 && <span className="tabular text-champagne">({chips.length})</span>}
            </button>
            <span className="hidden text-[12px] text-muted sm:inline">{list.length} {list.length === 1 ? "garment" : "garments"}</span>
          </div>
          <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-silver">
            <span className="hidden sm:inline">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="bg-transparent py-1 text-[11px] uppercase tracking-[0.16em] text-ivory outline-none [&>option]:bg-[#111]">
              <option value="featured">Featured</option>
              <option value="price-asc">Price, low to high</option>
              <option value="price-desc">Price, high to low</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>
        {chips.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {chips.map((c) => (
              <button key={c.label} onClick={c.clear} className="flex items-center gap-1.5 border border-[#2a2a2a] px-2.5 py-1 text-[11px] text-silver transition-colors hover:text-ivory">
                {c.label} <X size={11} />
              </button>
            ))}
            <button onClick={() => setF(empty(gender))} className="px-2 text-[11px] text-muted underline-offset-4 hover:underline">
              Clear all
            </button>
          </div>
        )}
        <div className="py-10 md:py-14">
          {list.length === 0 ? (
            <EmptyState title="Nothing matches, yet." body="No garments match the selected filters. Adjust or clear them to see the full collection." action={<button className="btn btn-ghost btn-sm" onClick={() => setF(empty(gender))}>Clear filters</button>} />
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-12 md:grid-cols-3 md:gap-x-5">
              <AnimatePresence mode="popLayout" initial={false}>
                {list.map((p) => (
                  <motion.div key={p.slug} layout="position" initial={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)", transition: { duration: 0.24, ease: EASE_OUT } }} exit={{ opacity: 0, scale: 0.98, filter: "blur(2px)", transition: { duration: 0.14, ease: EASE_OUT } }} transition={{ layout: { duration: 0.3, ease: EASE_OUT } }}>
                    <ProductCard product={p} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[75]">
            <motion.div className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside
              role="dialog"
              aria-label="Filters"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.5, ease: EASE_DRAWER }}
              className="absolute inset-y-0 left-0 flex w-full max-w-[400px] flex-col border-r border-[#222] bg-[#0d0d0d]"
            >
              <div className="flex items-center justify-between border-b border-[#1f1f1f] px-6 py-5">
                <p className="text-[11px] uppercase tracking-[0.24em]">Filter</p>
                <button aria-label="Close filters" onClick={() => setOpen(false)} className="-mr-2 p-2 text-silver hover:text-ivory">
                  <X size={16} />
                </button>
              </div>
              <div className="flex-1 space-y-9 overflow-y-auto px-6 py-7">
                <Group title="Collection">
                  {(["all", "men", "women"] as const).map((g) => (
                    <Check key={g} checked={f.gender === g} radio onChange={() => setF((x) => ({ ...x, gender: g }))} label={g === "all" ? "Collection 001 — All" : g === "men" ? "Men" : "Women"} />
                  ))}
                </Group>
                <Group title="Garment colour">
                  {["black", "white"].map((g) => (
                    <Check key={g} checked={f.garment.includes(g)} onChange={() => toggle("garment", g)} label={g === "black" ? "Obsidian black" : "Warm white"} />
                  ))}
                </Group>
                <Group title="QR colour">
                  {visibleProducts.map((p) => (
                    <Check key={p.slug} checked={f.qr.includes(p.slug)} onChange={() => toggle("qr", p.slug)} label={p.qrLabel} icon={<Swatch garment={p.garment} qr={p.qrColor} size={13} />} />
                  ))}
                </Group>
                <Group title="Fit">
                  {["Structured", "Tailored"].map((g) => (
                    <Check key={g} checked={f.fit.includes(g)} onChange={() => toggle("fit", g)} label={g === "Structured" ? "Structured (men)" : "Tailored (women)"} />
                  ))}
                </Group>
                <Group title="Size">
                  <div className="grid grid-cols-6 gap-1">
                    {SIZES.map((s) => (
                      <button key={s} aria-pressed={f.size.includes(s)} onClick={() => toggle("size", s)} className={cn("h-10 border text-[12px] transition-colors", f.size.includes(s) ? "border-ivory bg-ivory text-obsidian" : "border-[#2e2e2e] hover:border-[#666]")}>
                        {s}
                      </button>
                    ))}
                  </div>
                </Group>
                <Group title="Availability">
                  <Check checked={f.inStock} onChange={() => setF((x) => ({ ...x, inStock: !x.inStock }))} label="In stock" />
                  <Check checked={f.wishlist} onChange={() => setF((x) => ({ ...x, wishlist: !x.wishlist }))} label="Saved to wishlist" />
                </Group>
              </div>
              <div className="grid grid-cols-2 gap-2 border-t border-[#1f1f1f] p-5">
                <button className="btn btn-ghost" onClick={() => setF(empty(gender))}>
                  Clear
                </button>
                <button className="btn btn-primary" onClick={() => setOpen(false)}>
                  Show {list.length}
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="eyebrow mb-4">{title}</legend>
      <div className="space-y-3">{children}</div>
    </fieldset>
  );
}

function Check({ checked, onChange, label, icon, radio }: { checked: boolean; onChange: () => void; label: string; icon?: React.ReactNode; radio?: boolean }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 text-[14px] text-ivory/90">
      <input type={radio ? "radio" : "checkbox"} checked={checked} onChange={onChange} className="peer sr-only" />
      <span className={cn("grid h-4 w-4 place-items-center border transition-colors peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-champagne", radio && "rounded-full", checked ? "border-ivory" : "border-[#444]")}>
        <span className={cn("h-2 w-2 bg-ivory transition-transform duration-200 ease-[var(--ease-out)]", radio && "rounded-full", checked ? "scale-100" : "scale-0")} />
      </span>
      {icon}
      {label}
    </label>
  );
}

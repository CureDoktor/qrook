"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Eye } from "lucide-react";
import { motion } from "motion/react";
import type { Product } from "@/lib/types";
import { Garment } from "@/components/brand/Garment";
import { Swatch } from "@/components/ui/bits";
import { useStore } from "@/lib/store";
import { cn, eur } from "@/lib/utils";
import { COLLECTION_NAME } from "@/lib/catalog";

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const [back, setBack] = useState(false);
  const wish = useStore((s) => s.hydrated && s.wishlist.includes(product.slug));
  const toggle = useStore((s) => s.toggleWishlist);
  const setQuickView = useStore((s) => s.setQuickView);
  const toast = useStore((s) => s.toast);
  const soldOut = Object.values(product.stock).every((v) => v === 0);
  void priority;
  return (
    <article className="group relative">
      <div
        className="relative aspect-[4/5] overflow-hidden"
        onMouseEnter={() => setBack(true)}
        onMouseLeave={() => setBack(false)}
      >
        <Link href={`/product/${product.slug}`} aria-label={product.name} className="absolute inset-0 block">
          <Garment product={product} view="front" className="absolute inset-0 h-full w-full transition-transform duration-[900ms] ease-[var(--ease-out)] group-hover:scale-[1.03]" />
          <motion.div
            className="absolute inset-0"
            initial={false}
            animate={{ opacity: back ? 1 : 0, filter: back ? "blur(0px)" : "blur(6px)" }}
            transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
          >
            <Garment product={product} view="back" className="h-full w-full transition-transform duration-[900ms] ease-[var(--ease-out)] group-hover:scale-[1.03]" />
          </motion.div>
        </Link>
        <button
          aria-label={wish ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={wish}
          onClick={() => {
            toggle(product.slug);
            toast({ title: wish ? "Removed from wishlist" : "Saved to wishlist", body: product.name });
          }}
          className={cn("absolute right-3 top-3 z-10 p-2 transition-[transform,color] duration-150 active:scale-90", product.garment === "black" ? "text-ivory/80 hover:text-ivory" : "text-obsidian/70 hover:text-obsidian")}
        >
          <Heart size={16} strokeWidth={1.4} fill={wish ? "currentColor" : "none"} />
        </button>
        <div className="absolute bottom-3 left-3 z-10 flex gap-1 md:hidden">
          {(["front", "back"] as const).map((v) => (
            <button key={v} aria-label={`Show ${v}`} onClick={() => setBack(v === "back")} className={cn("h-1 w-5 transition-colors", (v === "back") === back ? (product.garment === "black" ? "bg-ivory" : "bg-obsidian") : product.garment === "black" ? "bg-ivory/25" : "bg-obsidian/25")} />
          ))}
        </div>
        <button
          onClick={() => setQuickView(product.slug)}
          className={cn(
            "absolute inset-x-3 bottom-3 z-10 hidden h-10 items-center justify-center gap-2 text-[10px] uppercase tracking-[0.22em] opacity-0 transition-[opacity,transform] duration-300 ease-[var(--ease-out)] focus:opacity-100 md:flex md:translate-y-1 group-hover:translate-y-0 group-hover:opacity-100",
            product.garment === "black" ? "bg-ivory text-obsidian" : "bg-obsidian text-ivory"
          )}
        >
          <Eye size={13} strokeWidth={1.5} /> Quick view
        </button>
        {soldOut && <span className="absolute left-3 top-3 bg-obsidian px-2 py-1 text-[9.5px] uppercase tracking-[0.2em]">Sold out</span>}
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[10px] uppercase tracking-[0.2em] text-muted">{COLLECTION_NAME}</p>
          <Link href={`/product/${product.slug}`} className="mt-1.5 block text-[14px] text-ivory">
            {product.name}
          </Link>
          <p className="mt-1 flex items-center gap-2 text-[12px] text-silver">
            <Swatch garment={product.garment} qr={product.qrColor} size={12} /> {product.qrLabel} on {product.garment === "black" ? "black" : "white"}
          </p>
        </div>
        <p className="tabular shrink-0 text-[13px] text-ivory">{eur(product.price)}</p>
      </div>
    </article>
  );
}

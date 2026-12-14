"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MoreHorizontal, Check } from "lucide-react";
import type { Garment, Identity } from "@/lib/types";
import { getProduct } from "@/lib/catalog";
import { Garment as GarmentArt } from "@/components/brand/Garment";
import { StatusBadge } from "@/components/ui/bits";
import { cn, num } from "@/lib/utils";
import { EASE_OUT } from "@/components/ui/motion";

export interface CardAction {
  label: string;
  onClick?: () => void;
  href?: string;
  danger?: boolean;
}

export function WardrobeCard({ g, identity, actions, selectable, selected, onSelect, href }: { g: Garment; identity?: Identity; actions: CardAction[]; selectable?: boolean; selected?: boolean; onSelect?: () => void; href: string }) {
  const p = getProduct(g.productSlug)!;
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setMenu(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", key);
    };
  }, [menu]);

  return (
    <article className={cn("group relative border bg-ink transition-colors duration-200", selected ? "border-champagne" : "border-[#1c1c1c]")}>
      <div className="relative">
        <Link href={href} aria-label={`${p.name} details`} className="block overflow-hidden">
          <GarmentArt product={p} view="back" seed={g.code} className="w-full transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.03]" />
        </Link>
        {selectable && (
          <button onClick={onSelect} aria-pressed={selected} aria-label={selected ? "Deselect" : "Select"} className={cn("absolute left-3 top-3 grid h-6 w-6 place-items-center border transition-colors", selected ? "border-champagne bg-champagne text-obsidian" : p.garment === "black" ? "border-ivory/50 bg-black/30" : "border-obsidian/40 bg-white/40")}>
            {selected && <Check size={13} />}
          </button>
        )}
        <div ref={ref} className="absolute right-2 top-2">
          <button onClick={() => setMenu((m) => !m)} aria-label="Garment actions" aria-expanded={menu} className={cn("p-2", p.garment === "black" ? "text-ivory/80 hover:text-ivory" : "text-obsidian/70 hover:text-obsidian")}>
            <MoreHorizontal size={18} />
          </button>
          <AnimatePresence>
            {menu && (
              <motion.ul
                role="menu"
                initial={{ opacity: 0, scale: 0.96, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.16, ease: EASE_OUT } }}
                exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.1 } }}
                style={{ transformOrigin: "top right" }}
                className="absolute right-0 z-20 w-52 border border-[#2a2a2a] bg-[#121212] p-1 shadow-[0_20px_50px_rgba(0,0,0,.5)]"
              >
                {actions.map((a) => (
                  <li key={a.label} role="none">
                    {a.href ? (
                      <Link role="menuitem" href={a.href} className="block px-3 py-2 text-[13px] text-ivory/90 hover:bg-[#1c1c1c]">{a.label}</Link>
                    ) : (
                      <button role="menuitem" onClick={() => { setMenu(false); a.onClick?.(); }} className={cn("block w-full px-3 py-2 text-left text-[13px] hover:bg-[#1c1c1c]", a.danger ? "text-bad" : "text-ivory/90")}>{a.label}</button>
                    )}
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <Link href={href} className="text-[14px]">{p.name}</Link>
          <StatusBadge status={g.status} />
        </div>
        <p className="mt-1 text-[12px] text-silver">
          Size {g.size} · {identity ? <span className="text-ivory">{identity.name} identity</span> : <span className="text-muted">No identity</span>}
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-y-1 font-mono text-[10.5px] text-muted">
          <dt>Serial</dt><dd className="truncate text-right text-silver">{g.serial}</dd>
          <dt>QR ID</dt><dd className="text-right text-silver">/s/{g.code}</dd>
        </dl>
        <div className="mt-3 flex justify-between border-t border-[#1c1c1c] pt-3 text-[12px]">
          <span><span className="tabular text-ivory">{num(g.visits)}</span> <span className="text-muted">valid visits</span></span>
          <span><span className="tabular text-ivory">{num(g.clicks)}</span> <span className="text-muted">clicks</span></span>
        </div>
      </div>
    </article>
  );
}

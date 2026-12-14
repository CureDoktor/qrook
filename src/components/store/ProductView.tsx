"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus, Minus, Gift, ZoomIn } from "lucide-react";
import { CARE, COLLECTION_NAME, PRODUCTS, SIZE_GUIDE, SPECS, getProduct } from "@/lib/catalog";
import type { Size } from "@/lib/types";
import { Garment, EmbroideryDetail, QRDetail, FabricDetail, LifestyleConcept } from "@/components/brand/Garment";
import { QuantitySelector, SizeSelector, Swatch, Reveal } from "@/components/ui/bits";
import { ProductCard } from "./ProductCard";
import { useStore } from "@/lib/store";
import { cn, eur } from "@/lib/utils";
import { EASE_IN_OUT, EASE_OUT } from "@/components/ui/motion";

const VIEWS = ["Front", "Back", "Embroidery", "QR detail", "Fabric", "Lifestyle"] as const;

export function ProductView({ slug }: { slug: string }) {
  const p = getProduct(slug)!;
  const router = useRouter();
  const [view, setView] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const [size, setSize] = useState<Size | null>(null);
  const [qty, setQty] = useState(1);
  const [sizeErr, setSizeErr] = useState(false);
  const [open, setOpen] = useState<string | null>("Details");
  const add = useStore((s) => s.addToBag);
  const wish = useStore((s) => s.hydrated && s.wishlist.includes(p.slug));
  const toggleWish = useStore((s) => s.toggleWishlist);
  const scroller = useRef<HTMLDivElement>(null);

  const render = (i: number, cls: string) => {
    switch (i) {
      case 0:
        return <Garment product={p} view="front" className={cls} />;
      case 1:
        return <Garment product={p} view="back" className={cls} />;
      case 2:
        return <EmbroideryDetail product={p} className={cls} />;
      case 3:
        return <QRDetail product={p} className={cn(cls, "aspect-[5/6]")} />;
      case 4:
        return <FabricDetail product={p} className={cn(cls, "aspect-[5/6]")} />;
      default:
        return <LifestyleConcept product={p} className={cn(cls, "aspect-[5/6]")} />;
    }
  };

  const stockFor = size ? p.stock[size] : null;
  const variants = PRODUCTS.filter((x) => x.gender === p.gender);
  const others = PRODUCTS.filter((x) => x.slug !== p.slug).sort((a, b) => (a.gender === p.gender ? -1 : 1) - (b.gender === p.gender ? -1 : 1)).slice(0, 3);

  const requireSize = () => {
    if (!size) {
      setSizeErr(true);
      return false;
    }
    return true;
  };

  return (
    <div className="pt-16 md:pt-[72px]">
      <div className="grid lg:grid-cols-[1.25fr_1fr]">
        {/* gallery */}
        <div className="lg:sticky lg:top-[72px] lg:h-[calc(100dvh-72px)]">
          {/* mobile: swipe gallery */}
          <div ref={scroller} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto lg:hidden" onScroll={(e) => setView(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
            {VIEWS.map((v, i) => (
              <div key={v} className="w-full shrink-0 snap-center">
                {render(i, "block w-full aspect-[5/6]")}
              </div>
            ))}
          </div>
          <div className="flex justify-center gap-1.5 py-3 lg:hidden">
            {VIEWS.map((v, i) => (
              <button key={v} aria-label={`Show ${v}`} onClick={() => scroller.current?.scrollTo({ left: i * scroller.current.clientWidth, behavior: "smooth" })} className={cn("h-[3px] w-6 transition-colors", i === view ? "bg-ivory" : "bg-[#333]")} />
            ))}
          </div>
          {/* desktop: main + thumbs */}
          <div className="hidden h-full gap-3 p-3 lg:flex">
            <div className="flex w-[84px] shrink-0 flex-col gap-2" role="tablist" aria-label="Product images">
              {VIEWS.map((v, i) => (
                <button key={v} role="tab" aria-selected={view === i} aria-label={v} onClick={() => { setView(i); setZoom(false); }} className={cn("relative overflow-hidden transition-opacity duration-200", view === i ? "opacity-100" : "opacity-45 hover:opacity-80")}>
                  {render(i, "block w-full aspect-[5/6]")}
                  {view === i && <motion.span layoutId="thumb" className="absolute inset-x-0 bottom-0 h-[2px] bg-ivory" />}
                </button>
              ))}
            </div>
            <div
              className={cn("relative flex-1 overflow-hidden bg-[#111]", zoom ? "cursor-zoom-out" : "cursor-zoom-in")}
              onClick={() => setZoom((z) => !z)}
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
              }}
              role="button"
              aria-label={zoom ? "Zoom out" : "Zoom in"}
              tabIndex={0}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && setZoom((z) => !z)}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={view} className="absolute inset-0 flex items-center justify-center" initial={{ opacity: 0, filter: "blur(8px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(8px)" }} transition={{ duration: 0.35, ease: EASE_OUT }}>
                  <div className="h-full w-full transition-transform duration-500 ease-[var(--ease-out)]" style={{ transform: zoom ? "scale(2.2)" : "scale(1)", transformOrigin: origin }}>
                    {render(view, "h-full w-full object-cover [&]:aspect-auto")}
                  </div>
                </motion.div>
              </AnimatePresence>
              <span className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-ivory/60 mix-blend-difference">
                <ZoomIn size={12} /> {VIEWS[view]} · concept illustration
              </span>
            </div>
          </div>
        </div>

        {/* info */}
        <div className="wrap max-w-none py-10 lg:px-14 lg:py-16 xl:px-20">
          <div className="max-w-[520px]">
            <nav aria-label="Breadcrumb" className="mb-8 text-[11px] text-muted">
              <Link href="/shop" className="hover:text-ivory">Shop</Link> / <Link href={`/shop/${p.gender}`} className="capitalize hover:text-ivory">{p.gender}</Link> / <span className="text-silver">{p.short}</span>
            </nav>
            <p className="eyebrow">{COLLECTION_NAME}</p>
            <h1 className="display mt-3 text-5xl md:text-6xl">{p.name}</h1>
            <p className="mt-3 text-[15px] italic text-silver" style={{ fontFamily: "var(--font-serif)" }}>
              {p.tagline}
            </p>
            <p className="tabular mt-6 text-[17px]">{eur(p.price)}</p>
            <p className="mt-1 text-[12px] text-muted">Including VAT. Every garment includes a permanent digital identity.</p>

            <div className="mt-9">
              <p className="label">
                Colour · <span className="normal-case tracking-normal text-ivory">{p.qrLabel} on {p.garmentLabel.toLowerCase()}</span>
              </p>
              <div className="mt-3 flex items-center gap-2">
                {variants.map((v) => (
                  <Link key={v.slug} href={`/product/${v.slug}`} aria-label={v.name} aria-current={v.slug === p.slug} className={cn("grid h-11 w-11 place-items-center border transition-colors", v.slug === p.slug ? "border-ivory" : "border-[#2a2a2a] hover:border-[#666]")}>
                    <Swatch garment={v.garment} qr={v.qrColor} size={22} />
                  </Link>
                ))}
                <span className="mx-2 h-6 w-px bg-[#2a2a2a]" />
                <Link href={`/product/${p.gender === "men" ? "blush" : "aurum"}`} className="text-[11px] text-silver underline-offset-4 hover:text-ivory hover:underline">
                  View {p.gender === "men" ? "women's" : "men's"}
                </Link>
              </div>
            </div>

            <div className="mt-8">
              <div className="flex items-baseline justify-between">
                <p className="label">Size · {p.gender === "men" ? "Men's structured cut" : "Women's tailored cut"}</p>
                <button onClick={() => setOpen("Size guide")} className="text-[11px] text-silver underline underline-offset-4 hover:text-ivory">
                  Size guide
                </button>
              </div>
              <SizeSelector value={size} onChange={(s) => { setSize(s); setSizeErr(false); }} stock={p.stock} />
              <div className="mt-2 h-5 text-[12px]">
                {sizeErr ? (
                  <span className="text-bad" role="alert">Select a size to continue.</span>
                ) : stockFor !== null ? (
                  stockFor === 0 ? <span className="text-bad">Unavailable in this size</span> : stockFor < 5 ? <span className="text-warn">Only {stockFor} left in {size}</span> : <span className="text-ok">In stock · ships in 2–4 business days after personalization</span>
                ) : null}
              </div>
            </div>

            <div className="mt-4 flex items-center gap-4">
              <QuantitySelector value={qty} onChange={setQty} max={Math.min(10, stockFor ?? 10)} />
              <button onClick={() => toggleWish(p.slug)} className="text-[11px] uppercase tracking-[0.18em] text-silver transition-colors hover:text-ivory">
                {wish ? "Saved" : "Save to wishlist"}
              </button>
            </div>

            <div className="mt-6 grid gap-2">
              <button
                className="btn btn-primary h-14"
                onClick={() => requireSize() && router.push(`/customize?product=${p.slug}&size=${size}&qty=${qty}`)}
              >
                Personalize your QROOK
              </button>
              <button
                className="btn btn-ghost h-14"
                onClick={() => {
                  if (!requireSize()) return;
                  add(p.slug, size!, qty);
                }}
              >
                Add to bag
              </button>
              <p className="text-center text-[12px] text-muted">Prefer to decide later? Add to bag now and personalize any time from My QROOK.</p>
              <Link href={`/customize?product=${p.slug}&for=gift${size ? `&size=${size}` : ""}`} className="mt-2 flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.2em] text-champagne hover:text-ivory">
                <Gift size={13} /> Give as a gift
              </Link>
            </div>

            <p className="mt-10 text-[14px] leading-relaxed text-silver">{p.description}</p>

            <div className="mt-10 border-t border-[#1f1f1f]">
              {[
                {
                  k: "Details",
                  c: (
                    <dl className="grid grid-cols-[110px_1fr] gap-y-2 text-[13px]">
                      <dt className="text-muted">Garment</dt>
                      <dd>{p.garmentLabel}</dd>
                      <dt className="text-muted">QR colour</dt>
                      <dd>{p.qrLabel}</dd>
                      <dt className="text-muted">Front</dt>
                      <dd>Embroidered symbol in {p.qrLabel.toLowerCase().replace("matte ", "")}</dd>
                      <dt className="text-muted">Mood</dt>
                      <dd>{p.mood}</dd>
                      <dt className="text-muted">Fit</dt>
                      <dd>{p.fit}</dd>
                    </dl>
                  ),
                },
                {
                  k: "Size guide",
                  c: (
                    <div>
                      <table className="tabular w-full text-left text-[13px]">
                        <thead className="text-muted">
                          <tr>
                            <th className="py-1.5 font-normal">Size</th>
                            <th className="font-normal">Chest</th>
                            <th className="font-normal">Length</th>
                            <th className="font-normal">Shoulder</th>
                          </tr>
                        </thead>
                        <tbody>
                          {SIZE_GUIDE[p.gender].map((r) => (
                            <tr key={r.size} className={cn("border-t border-[#1c1c1c]", r.size === size && "text-champagne")}>
                              <td className="py-1.5">{r.size}</td>
                              <td>{r.chest}</td>
                              <td>{r.length}</td>
                              <td>{r.shoulder}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <p className="mt-3 text-[12px] text-muted">Garment measurements in centimetres. {p.gender === "men" ? "Structured fit: take your usual size." : "Tailored fit: size up for a relaxed drape."}</p>
                    </div>
                  ),
                },
                {
                  k: "Materials",
                  c: (
                    <ul className="space-y-1.5 text-[13px]">
                      {SPECS.map(([a, b]) => (
                        <li key={a} className="grid grid-cols-[110px_1fr]">
                          <span className="text-muted">{a}</span>
                          <span>{b}</span>
                        </li>
                      ))}
                      <li className="pt-2 text-[12px] text-muted">Proposed specification. Wash durability targets of up to 100 cycles are subject to physical validation.</li>
                    </ul>
                  ),
                },
                { k: "Care", c: <ul className="list-inside list-disc space-y-1 text-[13px] text-silver">{CARE.map((c) => <li key={c}>{c}</li>)}</ul> },
                {
                  k: "Shipping & returns",
                  c: (
                    <p className="text-[13px] leading-relaxed text-silver">
                      Standard delivery 4–6 business days, express 1–2. Unpersonalized garments may be returned within 30 days. Garments personalized before production can be re-personalized at any time, free of charge. <Link href="/shipping" className="underline underline-offset-4">Shipping</Link> · <Link href="/returns" className="underline underline-offset-4">Returns</Link>
                    </p>
                  ),
                },
              ].map((s) => (
                <div key={s.k} className="border-b border-[#1f1f1f]">
                  <button aria-expanded={open === s.k} onClick={() => setOpen(open === s.k ? null : s.k)} className="flex w-full items-center justify-between py-5 text-[11px] uppercase tracking-[0.22em]">
                    {s.k}
                    {open === s.k ? <Minus size={13} /> : <Plus size={13} />}
                  </button>
                  <AnimatePresence initial={false}>
                    {open === s.k && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE_IN_OUT }} className="overflow-hidden">
                        <div className="pb-6">{s.c}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <section className="wrap border-t border-[#1a1a1a] py-24">
        <Reveal>
          <p className="eyebrow">From the same collection</p>
          <h2 className="display mt-3 text-4xl md:text-5xl">Complete the Original.</h2>
        </Reveal>
        <div className="mt-12 grid grid-cols-2 gap-x-3 gap-y-12 md:grid-cols-3 md:gap-x-5">
          {others.map((o, i) => (
            <Reveal key={o.slug} delay={i * 0.05} className={i === 2 ? "hidden md:block" : ""}>
              <ProductCard product={o} />
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}

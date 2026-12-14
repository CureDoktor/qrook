"use client";

import { useShallow } from "zustand/react/shallow";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Pencil, Info } from "lucide-react";
import { useStore, bagTotals, unitKey, useUser } from "@/lib/store";
import { GIFT_PRESENTATIONS, getProduct } from "@/lib/catalog";
import { SIZES, type BagItem, type BagUnitConfig, type Size } from "@/lib/types";
import { Garment } from "@/components/brand/Garment";
import { EmptyState, QuantitySelector, Segmented } from "@/components/ui/bits";
import { EASE_OUT } from "@/components/ui/motion";
import { cn, eur } from "@/lib/utils";
import { unitSummary } from "./bagUtils";

export function BagPage() {
  const bag = useStore((s) => s.bag);
  const hydrated = useStore((s) => s.hydrated);
  const t = bagTotals(bag);
  const giftRecipients = new Set(bag.flatMap((b) => b.units.filter((u) => u.ownership === "gift").map((u) => u.gift?.recipientName || "?")));

  return (
    <div className="wrap pb-24 pt-28 md:pt-36">
      <p className="eyebrow">Shopping bag</p>
      <h1 className="display mt-4 text-5xl md:text-6xl">Your selection.</h1>
      {!hydrated ? (
        <div className="h-64" />
      ) : bag.length === 0 ? (
        <div className="mt-12">
          <EmptyState title="Your bag is empty." body="Every QROOK carries its own permanent digital identity. Begin with Collection 001." action={<Link href="/shop" className="btn btn-primary">Explore the collection</Link>} />
        </div>
      ) : (
        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div>
            <ul className="divide-y divide-[#1c1c1c] border-y border-[#1c1c1c]">
              <AnimatePresence initial={false}>
                {bag.map((b) => (
                  <motion.li key={b.id} layout exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: EASE_OUT }} className="overflow-hidden">
                    <Line item={b} bag={bag} />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <Link href="/shop" className="link-underline mt-8 inline-block text-[11px] uppercase tracking-[0.2em]">
              Continue shopping
            </Link>
          </div>
          <aside className="h-max lg:sticky lg:top-28">
            <div className="panel p-6">
              <p className="eyebrow mb-5">Summary</p>
              <dl className="space-y-2.5 text-[14px]">
                <div className="flex justify-between"><dt className="text-silver">{t.units} {t.units === 1 ? "garment" : "garments"}</dt><dd className="tabular">{eur(t.subtotal)}</dd></div>
                {t.bundle && <div className="flex justify-between text-champagne"><dt>{t.bundle.label}</dt><dd className="tabular">−{eur(t.discount)}</dd></div>}
                {t.giftWrap > 0 && <div className="flex justify-between"><dt className="text-silver">Atelier gift presentation</dt><dd className="tabular">{eur(t.giftWrap)}</dd></div>}
                <div className="flex justify-between"><dt className="text-silver">Shipping</dt><dd className="text-silver">At checkout</dd></div>
                <div className="flex justify-between border-t border-[#222] pt-3 text-[16px]"><dt>Total</dt><dd className="tabular">{eur(t.total)}</dd></div>
              </dl>
              <Link href="/checkout" className="btn btn-primary mt-6 w-full">Checkout</Link>
              <p className="mt-3 text-center text-[12px] text-muted">Guest checkout. No account required.</p>
            </div>
            <div className="mt-4 border border-[#1c1c1c] p-5">
              <p className="eyebrow mb-3">Bundles</p>
              <ul className="space-y-2 text-[13px]">
                {[["QROOK Together", "2 garments", "5%", 2], ["QROOK Trinity", "3–5 garments", "8%", 3], ["QROOK Circle", "6+ garments, for groups", "12%", 6]].map(([n, d, r, min]) => (
                  <li key={n as string} className={cn("flex justify-between", t.bundle?.label.startsWith(n as string) ? "text-champagne" : "text-silver")}>
                    <span>{n} <span className="text-muted">· {d}</span></span>
                    <span className="tabular">{t.units >= (min as number) && t.bundle?.label.startsWith(n as string) ? "Applied" : `−${r}`}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11px] text-muted">Applied automatically to the whole bag. One bundle per order.</p>
            </div>
            {giftRecipients.size > 1 && (
              <p className="mt-4 flex gap-2 text-[12px] leading-relaxed text-silver">
                <Info size={14} className="mt-0.5 shrink-0 text-champagne" /> This order contains gifts for {giftRecipients.size} recipients. In this version, the whole order ships to one address; each gift is individually boxed with its own message and activation card.
              </p>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

function Line({ item, bag }: { item: BagItem; bag: BagItem[] }) {
  const p = getProduct(item.productSlug)!;
  const setQty = useStore((s) => s.setBagQty);
  const setSize = useStore((s) => s.setBagSize);
  const remove = useStore((s) => s.removeFromBag);
  return (
    <div className="grid gap-6 py-8 sm:grid-cols-[150px_1fr]">
      <Link href={`/product/${p.slug}`} className="w-28 sm:w-full">
        <Garment product={p} view="back" className="w-full" />
      </Link>
      <div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Link href={`/product/${p.slug}`} className="text-[16px]">{p.name}</Link>
            <p className="mt-1 text-[12px] text-silver">{p.qrLabel} QR · {p.garmentLabel} · {eur(p.price)} each</p>
          </div>
          <p className="tabular text-[15px]">{eur(p.price * item.qty)}</p>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <label className="flex items-center gap-2 text-[12px] text-silver">
            Size
            <select value={item.size} onChange={(e) => setSize(item.id, e.target.value as Size)} className="border border-[#2e2e2e] bg-transparent px-2 py-1.5 text-ivory outline-none [&>option]:bg-[#111]">
              {SIZES.map((s) => <option key={s} disabled={p.stock[s] === 0}>{s}</option>)}
            </select>
          </label>
          <QuantitySelector small value={item.qty} onChange={(n) => setQty(item.id, n)} />
          <button onClick={() => remove(item.id)} className="ml-auto text-[11px] uppercase tracking-[0.18em] text-muted hover:text-ivory">Remove</button>
        </div>
        <ul className="mt-5 space-y-2">
          {item.units.map((u, i) => (
            <UnitRow key={i} item={item} index={i} unit={u} bag={bag} />
          ))}
        </ul>
      </div>
    </div>
  );
}

function UnitRow({ item, index, unit, bag }: { item: BagItem; index: number; unit: BagUnitConfig; bag: BagItem[] }) {
  const setUnit = useStore((s) => s.setUnit);
  const router = useRouter();
  const user = useUser();
  const identities = useStore(useShallow((s) => s.identities.filter((i) => s.session.userId && i.ownerType === "user" && i.ownerId === s.session.userId)));
  const s = unitSummary(unit, bag);
  const myKey = unitKey(item.id, index);
  // candidates to share an identity with: personal units that own a new or existing identity
  const shareable = bag.flatMap((b) =>
    b.units.map((u, i) => ({ key: unitKey(b.id, i), u, b, i })).filter((x) => x.key !== myKey && x.u.ownership === "personal" && (x.u.identityMode === "new" || x.u.identityMode === "existing"))
  );

  return (
    <li className="border border-[#1f1f1f] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] text-muted">#{index + 1}</span>
          <Segmented
            value={unit.ownership}
            onChange={(v) => setUnit(item.id, index, v === "gift" ? { ownership: "gift", identityMode: "later", gift: unit.gift ?? { recipientName: "", message: "", presentation: "signature" } } : { ownership: "personal", identityMode: "later" })}
            options={[{ value: "personal", label: "Personal" }, { value: "gift", label: "Gift" }]}
          />
        </div>
        <span className={cn("text-[12px]", s.configured ? "text-ok" : "text-silver")}>{s.identity}</span>
      </div>
      {unit.ownership === "personal" ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <select
            aria-label="Digital identity"
            value={unit.identityMode === "existing" ? `existing:${unit.existingIdentityId}` : unit.identityMode === "same" ? `same:${unit.sameAsKey}` : unit.identityMode}
            onChange={(e) => {
              const v = e.target.value;
              if (v === "later") setUnit(item.id, index, { identityMode: "later" });
              else if (v === "new") router.push(`/customize?edit=${item.id}&unit=${index}`);
              else if (v.startsWith("existing:")) setUnit(item.id, index, { identityMode: "existing", existingIdentityId: v.slice(9) });
              else if (v.startsWith("same:")) setUnit(item.id, index, { identityMode: "same", sameAsKey: v.slice(5) });
            }}
            className="min-w-0 flex-1 border border-[#2e2e2e] bg-transparent px-3 py-2 text-[13px] outline-none [&>option]:bg-[#111]"
          >
            <option value="later">Customize later</option>
            <option value="new">{unit.identityMode === "new" ? `Individual identity · ${unit.draft?.displayName}` : "Create an individual identity…"}</option>
            {user && identities.map((i) => <option key={i.id} value={`existing:${i.id}`}>Use existing · {i.name}</option>)}
            {shareable.map((x) => (
              <option key={x.key} value={`same:${x.key}`}>
                Same identity as {getProduct(x.b.productSlug)!.short} #{x.i + 1}
                {x.u.draft?.displayName ? ` (${x.u.draft.displayName})` : ""}
              </option>
            ))}
          </select>
          {unit.identityMode === "new" && (
            <Link href={`/customize?edit=${item.id}&unit=${index}`} className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-silver hover:text-ivory">
              <Pencil size={12} /> Edit
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <input aria-label="Recipient name" className="field-box" placeholder="Recipient's name" value={unit.gift?.recipientName ?? ""} onChange={(e) => setUnit(item.id, index, { gift: { ...(unit.gift ?? { message: "", presentation: "signature" }), recipientName: e.target.value } as BagUnitConfig["gift"] })} />
          <select aria-label="Presentation" className="field-box [&>option]:bg-[#111]" value={unit.gift?.presentation ?? "signature"} onChange={(e) => setUnit(item.id, index, { gift: { ...(unit.gift ?? { recipientName: "", message: "" }), presentation: e.target.value as "signature" | "atelier" } as BagUnitConfig["gift"] })}>
            {GIFT_PRESENTATIONS.map((g) => <option key={g.id} value={g.id}>{g.label}{g.price ? ` (+${eur(g.price)})` : ""}</option>)}
          </select>
          <textarea aria-label="Gift message" className="field-box resize-none sm:col-span-2" rows={2} maxLength={200} placeholder="Personal message (optional)" value={unit.gift?.message ?? ""} onChange={(e) => setUnit(item.id, index, { gift: { ...(unit.gift ?? { recipientName: "", presentation: "signature" }), message: e.target.value } as BagUnitConfig["gift"] })} />
        </div>
      )}
    </li>
  );
}

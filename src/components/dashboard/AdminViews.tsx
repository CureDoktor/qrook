"use client";

import { useShallow } from "zustand/react/shallow";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LayoutGrid, ShoppingBag, Shirt, Boxes, Factory, QrCode, Users, Building2, Gift, ShieldAlert, BarChart3, Settings, Download, ExternalLink, Search, RotateCcw } from "lucide-react";
import { useStore } from "@/lib/store";
import { PRODUCTS, PRODUCTION_STEPS, ORDER_STAGES, getProduct, orderStageFromProduction } from "@/lib/catalog";
import { SIZES, type Garment, type Order } from "@/lib/types";
import { mergeSeries, series, sliceRange, summarize, type Range } from "@/lib/analytics";
import { BrandedQR, qrSvgString } from "@/components/brand/BrandedQR";
import { Garment as GarmentArt } from "@/components/brand/Garment";
import { ActivityChart, BarList, Stat } from "@/components/charts/Charts";
import { EmptyState, PrototypeNote, Segmented, StatusBadge, Swatch } from "@/components/ui/bits";
import { Modal } from "@/components/ui/Modal";
import { PublicIdentity } from "@/components/identity/PublicIdentity";
import { Body, DashboardShell, PageHead, type NavItem } from "./Shell";
import { RangeSelect } from "./AccountViews";
import { cn, domainOf, eur, fmtDate, fmtDateTime, num } from "@/lib/utils";
import { EASE_OUT } from "@/components/ui/motion";

const NAV: NavItem[] = [
  { href: "/admin", label: "Overview", icon: LayoutGrid, exact: true, primary: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag, primary: true },
  { href: "/admin/products", label: "Products", icon: Shirt },
  { href: "/admin/inventory", label: "Inventory", icon: Boxes },
  { href: "/admin/production", label: "Production", icon: Factory, primary: true },
  { href: "/admin/qr-registry", label: "QR Registry", icon: QrCode },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/companies", label: "Companies", icon: Building2 },
  { href: "/admin/gift-activations", label: "Gift Activations", icon: Gift },
  { href: "/admin/moderation", label: "Content Moderation", icon: ShieldAlert, primary: true },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const hydrated = useStore((s) => s.hydrated);
  return (
    <DashboardShell title="Operations" nav={NAV} current="admin" variant="admin">
      <div className="border-b border-champagne/30 bg-[#14110c] px-5 py-2 text-[11px] text-champagne md:px-10">Internal prototype · QROOK Operations. Not customer-facing. All data is simulated and stored in this browser.</div>
      {hydrated ? children : <div className="h-96" />}
    </DashboardShell>
  );
}

const orderStage = (o: Order, garments: Garment[]) => orderStageFromProduction(Math.min(...o.lines.map((l) => garments.find((g) => g.id === l.garmentId)?.production ?? 8)));
const NEXT_ACTION = ["Generate production file", "Mark as printed", "Mark embroidery complete", "Perform quality control", "Confirm QR verification", "Mark as packed", "Mark as shipped", "Mark as delivered"];

/* ---------------- Overview ---------------- */
export function AdminOverview() {
  const orders = useStore((s) => s.orders);
  const garments = useStore((s) => s.garments);
  const codes = useStore((s) => s.activationCodes);
  const inquiries = useStore((s) => s.inquiries);
  const reports = useStore((s) => s.reports);
  const revenue = orders.reduce((a, o) => a + o.total, 0) + 7881.6;
  const pending = garments.filter((g) => g.orderId && g.production < 7 && g.ownerType !== "workspace");
  const active = garments.filter((g) => g.status === "active").length;
  return (
    <>
      <PageHead eyebrow="QROOK Operations" title="Today." sub="Monday, 14 December 2026" />
      <Body className="space-y-10">
        <div className="grid grid-cols-2 gap-px bg-[#1c1c1c] md:grid-cols-3 xl:grid-cols-6">
          <Stat label="Revenue" value={eur(Math.round(revenue))} sub="Incl. B2B" />
          <Stat label="Total orders" value={num(orders.length + 2)} sub="2 B2B" />
          <Stat label="Pending production" value={num(pending.length)} sub="Garments" />
          <Stat label="Active garments" value={num(active)} />
          <Stat label="Gift activations" value={`${codes.filter((c) => c.redeemed).length}/${codes.length}`} sub="Redeemed" />
          <Stat label="B2B inquiries" value={num(inquiries.length)} sub={`${inquiries.filter((i) => i.status === "new").length} new`} />
        </div>
        <div className="grid gap-6 xl:grid-cols-2">
          <section className="panel p-5">
            <div className="mb-4 flex items-center justify-between"><p className="eyebrow">Production queue</p><Link href="/admin/production" className="text-[11px] uppercase tracking-[0.16em] text-silver hover:text-ivory">Open →</Link></div>
            <ul className="divide-y divide-[#1c1c1c]">
              {pending.slice(0, 6).map((g) => {
                const p = getProduct(g.productSlug)!;
                return (
                  <li key={g.id} className="flex items-center gap-3 py-2.5 text-[13px]">
                    <Swatch garment={p.garment} qr={p.qrColor} size={12} />
                    <span className="flex-1">{p.short} · {g.size} <span className="font-mono text-[11px] text-muted">{g.serial}</span></span>
                    <span className="text-[12px] text-silver">{PRODUCTION_STEPS[g.production]}</span>
                  </li>
                );
              })}
              {pending.length === 0 && <li className="py-6 text-center text-[13px] text-muted">Queue clear.</li>}
            </ul>
          </section>
          <section className="panel p-5">
            <div className="mb-4 flex items-center justify-between"><p className="eyebrow">Recent orders</p><Link href="/admin/orders" className="text-[11px] uppercase tracking-[0.16em] text-silver hover:text-ivory">All →</Link></div>
            <ul className="divide-y divide-[#1c1c1c]">
              {[...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6).map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 py-2.5 text-[13px]">
                  <span><span className="font-mono">{o.number}</span> <span className="text-muted">· {o.customerName}</span></span>
                  <span className="flex items-center gap-4"><span className="tabular">{eur(o.total)}</span><StatusBadge status={orderStage(o, garments) >= 5 ? "ok" : "warn"} label={ORDER_STAGES[orderStage(o, garments)]} /></span>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <div className="grid gap-px bg-[#1c1c1c] md:grid-cols-3">
          <Link href="/admin/moderation" className="bg-ink p-5 transition-colors hover:bg-[#141414]"><p className="eyebrow">Moderation</p><p className="display mt-2 text-3xl">{reports.filter((r) => r.status === "open").length} open reports</p></Link>
          <Link href="/admin/companies" className="bg-ink p-5 transition-colors hover:bg-[#141414]"><p className="eyebrow">B2B</p><p className="display mt-2 text-3xl">{inquiries.filter((i) => i.status === "new").length} new inquiries</p></Link>
          <Link href="/admin/analytics" className="bg-ink p-5 transition-colors hover:bg-[#141414]"><p className="eyebrow">Traffic quality</p><p className="display mt-2 text-3xl">Anti-spam demo</p></Link>
        </div>
      </Body>
    </>
  );
}

/* ---------------- Orders ---------------- */
export function AdminOrders() {
  const orders = useStore((s) => s.orders);
  const garments = useStore((s) => s.garments);
  const setProduction = useStore((s) => s.setProduction);
  const toast = useStore((s) => s.toast);
  const [q, setQ] = useState("");
  const [stage, setStage] = useState("all");
  const [open, setOpen] = useState<Order | null>(null);
  const list = [...orders]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .filter((o) => (!q || `${o.number} ${o.customerName} ${o.email}`.toLowerCase().includes(q.toLowerCase())) && (stage === "all" || String(orderStage(o, garments)) === stage));
  const live = open ? orders.find((o) => o.id === open.id)! : null;
  return (
    <>
      <PageHead eyebrow="Orders" title="Orders." />
      <Body>
        <Filters q={q} setQ={setQ} placeholder="Search order, name or email">
          <select aria-label="Stage" value={stage} onChange={(e) => setStage(e.target.value)} className="field-box w-auto py-2 text-[12px] [&>option]:bg-[#111]">
            <option value="all">All stages</option>
            {ORDER_STAGES.map((s, i) => <option key={s} value={i}>{s}</option>)}
          </select>
        </Filters>
        <div className="overflow-x-auto border border-[#1c1c1c]">
          <table className="w-full min-w-[820px] text-left text-[13px]">
            <thead className="bg-[#0e0e0e] text-[10.5px] uppercase tracking-[0.14em] text-muted">
              <tr><th className="px-4 py-3 font-normal">Order</th><th className="font-normal">Customer</th><th className="font-normal">Date</th><th className="font-normal">Qty</th><th className="font-normal">Personalization</th><th className="font-normal">Production</th><th className="font-normal">Shipping</th><th className="px-4 text-right font-normal">Total</th></tr>
            </thead>
            <tbody>
              {list.map((o) => {
                const st = orderStage(o, garments);
                const configured = o.lines.filter((l) => l.ownership === "gift" || !/later/i.test(l.identityLabel)).length;
                return (
                  <tr key={o.id} onClick={() => setOpen(o)} className="cursor-pointer border-t border-[#1a1a1a] hover:bg-[#0f0f0f]">
                    <td className="px-4 py-3 font-mono">{o.number}</td>
                    <td><span className="block">{o.customerName}</span><span className="text-[11px] text-muted">{o.email}</span></td>
                    <td className="text-silver">{fmtDate(o.createdAt)}</td>
                    <td className="tabular">{o.lines.length}</td>
                    <td className="text-silver">{configured}/{o.lines.length} configured</td>
                    <td><StatusBadge status={st >= 4 ? "ok" : st >= 1 ? "warn" : "neutral"} label={ORDER_STAGES[Math.min(st, 4)]} /></td>
                    <td className="text-silver">{st >= 6 ? "Delivered" : st >= 5 ? "Shipped" : "Not shipped"}</td>
                    <td className="tabular px-4 text-right">{eur(o.total)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {list.length === 0 && <p className="py-10 text-center text-[13px] text-muted">No orders match.</p>}
        </div>
      </Body>
      <Modal open={!!live} onClose={() => setOpen(null)} wide title={live ? `Order ${live.number}` : ""}>
        {live && (
          <div className="space-y-6 text-[13px]">
            <div className="grid gap-4 sm:grid-cols-3">
              <div><p className="label">Customer</p><p>{live.customerName}</p><p className="text-muted">{live.email}</p></div>
              <div><p className="label">Delivery</p><p className="text-silver">{live.delivery.street}, {live.delivery.postal} {live.delivery.city}, {live.delivery.country}</p></div>
              <div><p className="label">Shipping & payment</p><p className="text-silver">{live.shipping.label} · {live.payment}</p><p className="tabular">{eur(live.total)}</p></div>
            </div>
            <ul className="divide-y divide-[#1c1c1c] border-y border-[#1c1c1c]">
              {live.lines.map((l) => {
                const g = garments.find((x) => x.id === l.garmentId)!;
                const p = getProduct(l.productSlug)!;
                return (
                  <li key={l.garmentId} className="flex flex-wrap items-center gap-3 py-3">
                    <div className="w-10"><GarmentArt product={p} view="back" seed={g.code} className="w-full" /></div>
                    <div className="min-w-0 flex-1">
                      <p>{p.short} · {l.size} · <span className="text-silver">{l.ownership === "gift" ? `Gift · ${l.giftRecipient ?? ""}` : l.identityLabel}</span></p>
                      <p className="font-mono text-[11px] text-muted">{g.serial} · /s/{g.code}</p>
                    </div>
                    <span className="text-[12px] text-silver">{PRODUCTION_STEPS[g.production]}</span>
                    {g.production < 8 && (
                      <button className="btn btn-ghost btn-sm" onClick={() => { setProduction(g.id, g.production + 1); toast({ title: NEXT_ACTION[g.production], body: `${g.serial} · customer tracking updated` }); }}>
                        {NEXT_ACTION[g.production]}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="flex flex-wrap gap-2">
              <button className="btn btn-ghost btn-sm" onClick={() => { live.lines.forEach((l) => setProduction(l.garmentId, Math.max(7, garments.find((g) => g.id === l.garmentId)!.production))); toast({ title: "Order marked as shipped" }); }}>Mark order shipped</button>
              <button className="btn btn-ghost btn-sm" onClick={() => { live.lines.forEach((l) => setProduction(l.garmentId, 8)); toast({ title: "Order marked as delivered" }); }}>Mark delivered</button>
              <Link href="/admin/production" className="btn btn-primary btn-sm">Open production records</Link>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

function Filters({ q, setQ, placeholder, children }: { q: string; setQ: (v: string) => void; placeholder: string; children?: React.ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      <div className="relative w-full sm:w-72">
        <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input aria-label="Search" className="field-box py-2 pl-8 text-[12px]" placeholder={placeholder} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {children}
    </div>
  );
}

/* ---------------- Production ---------------- */
export function AdminProduction() {
  const garments = useStore(useShallow((s) => s.garments.filter((g) => g.orderId && g.ownerType !== "workspace")));
  const orders = useStore((s) => s.orders);
  const setProduction = useStore((s) => s.setProduction);
  const toast = useStore((s) => s.toast);
  const [tab, setTab] = useState<"queue" | "shipped" | "all">("queue");
  const [open, setOpen] = useState<string | null>(null);
  const list = garments
    .filter((g) => (tab === "queue" ? g.production < 7 : tab === "shipped" ? g.production >= 7 : true))
    .sort((a, b) => a.production - b.production || b.purchasedAt.localeCompare(a.purchasedAt));
  const g = garments.find((x) => x.id === open);
  const p = g ? getProduct(g.productSlug)! : null;
  const ord = g ? orders.find((o) => o.id === g.orderId) : null;

  const exportSvg = (gm: Garment) => {
    const pr = getProduct(gm.productSlug)!;
    const blob = new Blob([qrSvgString(gm.code, pr.qrColor, pr.garment === "black" ? "#111111" : "#EFEDE8")], { type: "image/svg+xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `QROOK-PROTOTYPE-ASSET-${gm.serial}.svg`;
    a.click();
    URL.revokeObjectURL(a.href);
    toast({ title: "Prototype SVG exported", body: "Decorative artwork only. Not a production-ready or scannable code." });
  };

  return (
    <>
      <PageHead eyebrow="Production" title="Production records." sub="One record per physical garment.">
        <Segmented value={tab} onChange={setTab} options={[{ value: "queue", label: `Queue ${garments.filter((x) => x.production < 7).length}` }, { value: "shipped", label: "Shipped" }, { value: "all", label: "All" }]} />
      </PageHead>
      <Body>
        {list.length === 0 ? (
          <EmptyState title="Production queue is clear." body="New orders appear here automatically." />
        ) : (
          <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
            {list.map((gm) => {
              const pr = getProduct(gm.productSlug)!;
              const o = orders.find((x) => x.id === gm.orderId);
              return (
                <motion.article layout key={gm.id} transition={{ duration: 0.3, ease: EASE_OUT }} className="flex gap-4 border border-[#1c1c1c] bg-ink p-4">
                  <button onClick={() => setOpen(gm.id)} aria-label="Open record" className="grid h-24 w-24 shrink-0 place-items-center" style={{ background: pr.garment === "black" ? "#141414" : "#EFEDE8" }}>
                    <BrandedQR seed={gm.code} fg={pr.qrColor} size={72} />
                  </button>
                  <div className="min-w-0 flex-1 text-[12px]">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[14px]">{pr.short} · {gm.size}</p>
                      <span className={cn("text-[10px] uppercase tracking-[0.14em]", gm.intent === "gift" ? "text-champagne" : "text-muted")}>{gm.intent}</span>
                    </div>
                    <p className="font-mono text-[10.5px] text-muted">{gm.serial} · /s/{gm.code}</p>
                    <p className="text-silver">{o?.number} · {pr.garmentLabel} / {pr.qrLabel}</p>
                    <div className="mt-2 flex h-1 gap-0.5" aria-label={`Step ${gm.production} of 8`}>
                      {Array.from({ length: 8 }).map((_, i) => <span key={i} className={cn("flex-1 transition-colors duration-500", i < gm.production ? "bg-champagne" : "bg-[#262626]")} />)}
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-silver">{PRODUCTION_STEPS[gm.production]}</span>
                      {gm.production < 8 && (
                        <button className="text-[10.5px] uppercase tracking-[0.12em] text-ivory underline-offset-4 hover:underline" onClick={() => { setProduction(gm.id, gm.production + 1); toast({ title: NEXT_ACTION[gm.production], body: `${gm.serial} · customer order tracking updated` }); }}>
                          {NEXT_ACTION[gm.production]} →
                        </button>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </Body>
      <Modal open={!!g} onClose={() => setOpen(null)} wide title={g ? `Production record · ${g.serial}` : ""}>
        {g && p && (
          <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_1.1fr]">
            <div>
              <div className="grid aspect-square place-items-center" style={{ background: p.garment === "black" ? "#141414" : "#EFEDE8" }}>
                <BrandedQR seed={g.code} fg={p.qrColor} size="72%" />
              </div>
              <p className="mt-2 text-[11px] text-muted">Branded QR preview · decorative prototype asset, not a production-ready scannable code.</p>
              <button className="btn btn-ghost btn-sm mt-3" onClick={() => exportSvg(g)}><Download size={13} /> Export prototype SVG</button>
            </div>
            <div className="space-y-5 text-[13px]">
              <dl className="grid grid-cols-[130px_1fr] gap-y-1.5">
                <dt className="text-muted">Order</dt><dd className="font-mono">{ord?.number}</dd>
                <dt className="text-muted">Product</dt><dd>{p.name}</dd>
                <dt className="text-muted">Garment colour</dt><dd>{p.garmentLabel}</dd>
                <dt className="text-muted">QR colour</dt><dd className="flex items-center gap-2"><span className="h-3 w-3" style={{ background: p.qrColor }} /> {p.qrLabel} · {p.qrColor}</dd>
                <dt className="text-muted">Size</dt><dd>{g.size}</dd>
                <dt className="text-muted">Serial</dt><dd className="font-mono">{g.serial}</dd>
                <dt className="text-muted">Permanent QR ID</dt><dd className="font-mono">{g.code}</dd>
                <dt className="text-muted">Ownership</dt><dd className="capitalize">{g.intent}</dd>
              </dl>
              <ol className="space-y-1.5">
                {PRODUCTION_STEPS.slice(1).map((s, i) => (
                  <li key={s} className={cn("flex items-center gap-3", i + 1 <= g.production ? "text-ivory" : "text-muted")}>
                    <span className={cn("h-2 w-2 rounded-full", i + 1 <= g.production ? "bg-champagne" : "bg-[#333]")} /> {s}
                  </li>
                ))}
              </ol>
              <div className="flex flex-wrap gap-2">
                {g.production < 8 && <button className="btn btn-primary btn-sm" onClick={() => { setProduction(g.id, g.production + 1); toast({ title: NEXT_ACTION[g.production] }); }}>{NEXT_ACTION[g.production]}</button>}
                {g.production > 0 && <button className="btn btn-ghost btn-sm" onClick={() => setProduction(g.id, g.production - 1)}><RotateCcw size={12} /> Undo step</button>}
                {ord?.userId && <span className="self-center text-[11px] text-muted">Customer tracking updates live.</span>}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

/* ---------------- Products & inventory ---------------- */
export function AdminProducts() {
  const garments = useStore((s) => s.garments);
  return (
    <>
      <PageHead eyebrow="Catalogue" title="Products." sub="Catalogue products and their physical garments are separate entities." />
      <Body>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {PRODUCTS.map((p) => {
            const made = garments.filter((g) => g.productSlug === p.slug);
            return (
              <article key={p.slug} className="flex gap-4 border border-[#1c1c1c] bg-ink p-4">
                <div className="w-24 shrink-0"><GarmentArt product={p} view="back" className="w-full" /></div>
                <div className="text-[13px]">
                  <p className="text-[15px]">{p.name}</p>
                  <p className="text-silver">{p.gender === "men" ? "Men" : "Women"} · {p.garmentLabel} · {p.qrLabel}</p>
                  <p className="tabular mt-2">{eur(p.price)}</p>
                  <p className="mt-2 text-muted">{made.length} physical garments registered · {Object.values(p.stock).reduce((a, b) => a + b, 0)} blanks in stock</p>
                  <Link href={`/product/${p.slug}`} className="mt-2 inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.14em] text-silver hover:text-ivory">Storefront <ExternalLink size={11} /></Link>
                </div>
              </article>
            );
          })}
        </div>
      </Body>
    </>
  );
}

export function AdminInventory() {
  return (
    <>
      <PageHead eyebrow="Inventory" title="Blank inventory." sub="Unpersonalized garment blanks by size." />
      <Body>
        <div className="overflow-x-auto border border-[#1c1c1c]">
          <table className="tabular w-full min-w-[640px] text-left text-[13px]">
            <thead className="bg-[#0e0e0e] text-[10.5px] uppercase tracking-[0.14em] text-muted">
              <tr><th className="px-4 py-3 font-normal">Product</th>{SIZES.map((s) => <th key={s} className="text-right font-normal">{s}</th>)}<th className="px-4 text-right font-normal">Total</th></tr>
            </thead>
            <tbody>
              {PRODUCTS.map((p) => (
                <tr key={p.slug} className="border-t border-[#1a1a1a]">
                  <td className="px-4 py-3"><span className="flex items-center gap-2"><Swatch garment={p.garment} qr={p.qrColor} size={12} /> {p.name}</span></td>
                  {SIZES.map((s) => <td key={s} className={cn("text-right", p.stock[s] === 0 ? "text-bad" : p.stock[s] < 5 ? "text-warn" : "")}>{p.stock[s]}</td>)}
                  <td className="px-4 text-right">{Object.values(p.stock).reduce((a, b) => a + b, 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-[12px] text-muted"><span className="text-warn">Amber</span> below 5 units · <span className="text-bad">red</span> sold out</p>
      </Body>
    </>
  );
}

/* ---------------- QR registry ---------------- */
export function AdminRegistry() {
  const garments = useStore((s) => s.garments);
  const users = useStore((s) => s.users);
  const identities = useStore((s) => s.identities);
  const workspaces = useStore((s) => s.workspaces);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const list = garments.filter((g) => !q || `${g.code} ${g.serial}`.toLowerCase().includes(q.toLowerCase()));
  const rows = list.slice(page * 30, page * 30 + 30);
  return (
    <>
      <PageHead eyebrow="QR Registry" title="Permanent identifiers." sub={`${num(garments.length)} registered garments. Public codes never change and never grant ownership.`} />
      <Body>
        <Filters q={q} setQ={(v) => { setQ(v); setPage(0); }} placeholder="Search code or serial" />
        <div className="overflow-x-auto border border-[#1c1c1c]">
          <table className="w-full min-w-[760px] text-left text-[13px]">
            <thead className="bg-[#0e0e0e] text-[10.5px] uppercase tracking-[0.14em] text-muted">
              <tr><th className="px-4 py-3 font-normal">Public code</th><th className="font-normal">Serial</th><th className="font-normal">Product</th><th className="font-normal">Owner</th><th className="font-normal">Identity</th><th className="font-normal">Status</th><th className="px-4 text-right font-normal">Raw / valid</th></tr>
            </thead>
            <tbody>
              {rows.map((g) => {
                const owner = g.ownerType === "workspace" ? workspaces.find((w) => w.id === g.ownerId)?.name : users.find((u) => u.id === g.ownerId)?.name;
                const ident = identities.find((i) => i.id === g.identityId);
                return (
                  <tr key={g.id} className="border-t border-[#1a1a1a] hover:bg-[#0f0f0f]">
                    <td className="px-4 py-2.5"><a href={`/s/${g.code}`} target="_blank" className="font-mono hover:underline">{g.code}</a></td>
                    <td className="font-mono text-[11px] text-silver">{g.serial}</td>
                    <td>{getProduct(g.productSlug)!.short} · {g.size}</td>
                    <td className="text-silver">{owner ?? (g.intent === "gift" ? "Unclaimed gift" : "Pending verification")}</td>
                    <td className="text-silver">{ident ? `${ident.name}${ident.moderation ? " · disabled" : ""}` : "—"}</td>
                    <td><StatusBadge status={g.status} /></td>
                    <td className="tabular px-4 text-right text-silver">{num(Math.round(g.visits * 2.6))} / <span className="text-ivory">{num(g.visits)}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex items-center justify-between text-[12px] text-silver">
          <span>{list.length ? page * 30 + 1 : 0}–{Math.min(list.length, page * 30 + 30)} of {list.length}</span>
          <div className="flex gap-2">
            <button disabled={page === 0} onClick={() => setPage(page - 1)} className="btn btn-ghost btn-sm">Previous</button>
            <button disabled={(page + 1) * 30 >= list.length} onClick={() => setPage(page + 1)} className="btn btn-ghost btn-sm">Next</button>
          </div>
        </div>
      </Body>
    </>
  );
}

/* ---------------- Customers ---------------- */
export function AdminCustomers() {
  const users = useStore((s) => s.users);
  const orders = useStore((s) => s.orders);
  const garments = useStore((s) => s.garments);
  const [q, setQ] = useState("");
  const list = users.filter((u) => !q || `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHead eyebrow="Customers" title="Customers." />
      <Body>
        <Filters q={q} setQ={setQ} placeholder="Search name or email" />
        <div className="overflow-x-auto border border-[#1c1c1c]">
          <table className="w-full min-w-[680px] text-left text-[13px]">
            <thead className="bg-[#0e0e0e] text-[10.5px] uppercase tracking-[0.14em] text-muted">
              <tr><th className="px-4 py-3 font-normal">Customer</th><th className="font-normal">City</th><th className="font-normal">Since</th><th className="font-normal">Garments owned</th><th className="font-normal">Orders</th><th className="px-4 text-right font-normal">Spend</th></tr>
            </thead>
            <tbody>
              {list.map((u) => {
                const os = orders.filter((o) => o.userId === u.id);
                return (
                  <tr key={u.id} className="border-t border-[#1a1a1a]">
                    <td className="px-4 py-3"><span className="block">{u.name}{u.role === "company-admin" && <span className="ml-2 text-[10px] uppercase tracking-[0.14em] text-champagne">Company admin</span>}</span><span className="text-[11px] text-muted">{u.email}</span></td>
                    <td className="text-silver">{u.city ?? "—"}</td>
                    <td className="text-silver">{fmtDate(u.createdAt)}</td>
                    <td className="tabular">{garments.filter((g) => g.ownerType === "user" && g.ownerId === u.id).length}</td>
                    <td className="tabular">{os.length}</td>
                    <td className="tabular px-4 text-right">{eur(os.reduce((a, o) => a + o.total, 0))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Body>
    </>
  );
}

/* ---------------- Companies ---------------- */
export function AdminCompanies() {
  const workspaces = useStore((s) => s.workspaces);
  const garments = useStore((s) => s.garments);
  const inquiries = useStore((s) => s.inquiries);
  const setStatus = useStore((s) => s.setInquiryStatus);
  return (
    <>
      <PageHead eyebrow="Companies" title="Companies & B2B." />
      <Body className="space-y-10">
        <section>
          <p className="eyebrow mb-4">Workspaces</p>
          {workspaces.map((w) => (
            <div key={w.id} className="flex flex-wrap items-center justify-between gap-4 border border-[#1c1c1c] bg-ink p-5">
              <div><p className="text-[15px]">{w.name}</p><p className="text-[12px] text-muted">{w.plan} · {w.country} · {garments.filter((g) => g.ownerId === w.id).length} garments</p></div>
              <Link href={`/workspace/${w.id}`} className="btn btn-ghost btn-sm">Open workspace</Link>
            </div>
          ))}
        </section>
        <section>
          <p className="eyebrow mb-4">Quote requests</p>
          <div className="space-y-3">
            {inquiries.map((i) => (
              <article key={i.id} className="border border-[#1c1c1c] bg-ink p-5 text-[13px]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[15px]">{i.company} <span className="text-muted">· {i.quantity} garments</span></p>
                    <p className="text-muted">{i.contact} · {i.email} · {fmtDateTime(i.createdAt)}</p>
                  </div>
                  <select aria-label="Inquiry status" value={i.status} onChange={(e) => setStatus(i.id, e.target.value as typeof i.status)} className="field-box w-auto py-1.5 text-[12px] [&>option]:bg-[#111]">
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="proposal">Proposal sent</option>
                  </select>
                </div>
                <p className="mt-3 text-silver">{i.use} · {i.experience} · {i.variants.join(", ")}{i.branding !== "None" ? ` · Branding: ${i.branding}` : ""}</p>
                {i.message && <p className="mt-2 italic text-muted">“{i.message}”</p>}
              </article>
            ))}
          </div>
        </section>
      </Body>
    </>
  );
}

/* ---------------- Gift activations ---------------- */
export function AdminGifts() {
  const codes = useStore((s) => s.activationCodes);
  const garments = useStore((s) => s.garments);
  const users = useStore((s) => s.users);
  return (
    <>
      <PageHead eyebrow="Gift activations" title="Activation codes." sub="Private, single-use codes printed inside gift packaging. Separate from the public QR code." />
      <Body>
        <div className="overflow-x-auto border border-[#1c1c1c]">
          <table className="w-full min-w-[640px] text-left text-[13px]">
            <thead className="bg-[#0e0e0e] text-[10.5px] uppercase tracking-[0.14em] text-muted">
              <tr><th className="px-4 py-3 font-normal">Code</th><th className="font-normal">Garment</th><th className="font-normal">Purchaser</th><th className="font-normal">Status</th><th className="px-4 font-normal">Redeemed by</th></tr>
            </thead>
            <tbody>
              {codes.map((c) => {
                const g = garments.find((x) => x.id === c.garmentId);
                return (
                  <tr key={c.code} className="border-t border-[#1a1a1a]">
                    <td className="px-4 py-3 font-mono">{c.code.slice(0, 8)}••••</td>
                    <td>{g ? `${getProduct(g.productSlug)!.short} · ${g.size}` : "—"} <span className="font-mono text-[11px] text-muted">{g?.serial}</span></td>
                    <td className="text-silver">{g?.purchaserEmail ?? "—"}</td>
                    <td>{c.redeemed ? <StatusBadge status="ok" label="Redeemed" /> : <StatusBadge status="pending" />}</td>
                    <td className="px-4 text-silver">{c.redeemed ? `${users.find((u) => u.id === c.redeemedBy)?.email ?? "—"} · ${fmtDateTime(c.redeemedAt!)}` : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Body>
    </>
  );
}

/* ---------------- Moderation ---------------- */
export function AdminModeration() {
  const reports = useStore((s) => s.reports);
  const identities = useStore((s) => s.identities);
  const moderate = useStore((s) => s.moderate);
  const toast = useStore((s) => s.toast);
  const [open, setOpen] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const r = reports.find((x) => x.id === open);
  const ident = r ? identities.find((i) => i.id === r.identityId) : null;
  const act = (a: "approved" | "disabled" | "restored") => {
    if (!r) return;
    if (a !== "approved" && !note.trim()) return toast({ title: "Record a moderation reason first", tone: "error" });
    moderate(r.id, a, note.trim() || "Reviewed. No action required.");
    toast({ title: a === "disabled" ? "Destination disabled" : a === "restored" ? "Destination restored" : "Report closed", body: a === "approved" ? undefined : `Public page /s/${r.garmentCode} updated.` });
    setNote("");
    setOpen(null);
  };
  return (
    <>
      <PageHead eyebrow="Content moderation" title="Reports." sub="Review destinations reported by visitors. Disabled destinations show a neutral unavailable page." />
      <Body>
        <div className="space-y-3">
          {reports.map((x) => {
            const i = identities.find((y) => y.id === x.identityId);
            return (
              <button key={x.id} onClick={() => { setOpen(x.id); setNote(x.decisionNote ?? ""); }} className="flex w-full flex-wrap items-center justify-between gap-3 border border-[#1c1c1c] bg-ink p-5 text-left transition-colors hover:border-[#333]">
                <div className="min-w-0 text-[13px]">
                  <p className="text-[15px]">{x.reason}</p>
                  <p className="text-muted">/s/{x.garmentCode} · {i?.displayName} · <span className="font-mono">{i ? domainOf(i.primaryUrl) : ""}</span> · {fmtDateTime(x.createdAt)}</p>
                  {x.decisionNote && <p className="mt-1 text-silver">Decision: {x.decisionNote}</p>}
                </div>
                <StatusBadge status={x.status === "open" ? "warn" : x.status === "disabled" ? "bad" : "ok"} label={x.status === "open" ? "Open" : x.status === "disabled" ? "Disabled" : x.status === "restored" ? "Restored" : "Approved"} />
              </button>
            );
          })}
        </div>
      </Body>
      <Modal open={!!r} onClose={() => setOpen(null)} wide title="Review destination">
        {r && ident && (
          <div className="grid gap-8 md:grid-cols-[260px_1fr]">
            <div className="pointer-events-none h-[460px] overflow-hidden rounded-[18px] border border-[#2a2a2a]">
              <div className="origin-top-left scale-[0.866]" style={{ width: 300 }}><PublicIdentity identity={ident} preview animate={false} /></div>
            </div>
            <div className="space-y-5 text-[13px]">
              <dl className="grid grid-cols-[120px_1fr] gap-y-1.5">
                <dt className="text-muted">Reason</dt><dd>{r.reason}</dd>
                <dt className="text-muted">Detail</dt><dd className="text-silver">{r.detail || "—"}</dd>
                <dt className="text-muted">Destination</dt><dd className="break-all font-mono">{ident.primaryUrl}</dd>
                <dt className="text-muted">Domain</dt><dd className="font-mono">{domainOf(ident.primaryUrl)}</dd>
                <dt className="text-muted">Current state</dt><dd>{ident.moderation === "disabled" ? <span className="text-bad">Disabled</span> : "Live"}</dd>
              </dl>
              <div>
                <label className="label" htmlFor="mnote">Moderation reason (recorded)</label>
                <textarea id="mnote" rows={3} className="field-box resize-none" value={note} onChange={(e) => setNote(e.target.value)} placeholder="For example: destination imitates a payment page." />
              </div>
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-ghost btn-sm" onClick={() => act("approved")}>Approve · no action</button>
                {ident.moderation === "disabled" ? (
                  <button className="btn btn-primary btn-sm" onClick={() => act("restored")}>Restore destination</button>
                ) : (
                  <button className="btn btn-sm bg-bad text-ivory" onClick={() => act("disabled")}>Disable public destination</button>
                )}
                <a href={`/s/${r.garmentCode}`} target="_blank" className="btn btn-quiet px-2 text-[10px]">Open public page <ExternalLink size={11} /></a>
              </div>
              <PrototypeNote>Destinations are reviewed as text. QROOK never loads reported sites inside its own pages.</PrototypeNote>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}

/* ---------------- Analytics + anti-spam demo ---------------- */
type Visit = { id: number; who: string; kind: "visitor" | "repeat" | "bot" | "owner" | "burst"; counted: boolean; reason: string; t: number };

export function AdminAnalytics() {
  const garments = useStore((s) => s.garments);
  const [range, setRange] = useState<Range>("30d");
  const pts = useMemo(() => sliceRange(mergeSeries(garments.filter((g) => g.visits).map((g) => series(g.id, g.visits, g.clicks))), range), [garments, range]);
  const sum = summarize(pts, "platform");
  const top = [...garments].sort((a, b) => b.visits - a.visits).slice(0, 6).map((g) => ({ label: getProduct(g.productSlug)!.short, sub: `/s/${g.code}`, value: g.visits, secondary: g.clicks }));
  return (
    <>
      <PageHead eyebrow="Platform analytics" title="Traffic quality.">
        <RangeSelect value={range} onChange={setRange} />
      </PageHead>
      <Body className="space-y-8">
        <div className="grid grid-cols-2 gap-px bg-[#1c1c1c] lg:grid-cols-4">
          <Stat label="Raw requests" value={num(sum.raw)} sub="Internal only" />
          <Stat label="Valid visits" value={num(sum.visits)} sub={`${Math.round((sum.visits / Math.max(1, sum.raw)) * 100)}% of raw`} />
          <Stat label="Est. unique visitors" value={num(sum.unique)} sub="Estimate" />
          <Stat label="Link clicks" value={num(sum.clicks)} />
        </div>
        <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
          <section className="panel p-5 md:p-6">
            <p className="eyebrow mb-5">Valid activity</p>
            <ActivityChart data={pts} height={260} />
          </section>
          <section className="panel p-5 md:p-6">
            <p className="eyebrow mb-5">Top garments · all time</p>
            <BarList rows={top} />
          </section>
        </div>
        <AntiSpamDemo />
      </Body>
    </>
  );
}

function AntiSpamDemo() {
  const [log, setLog] = useState<Visit[]>([]);
  const [clock, setClock] = useState(0); // simulated minutes
  const [seq, setSeq] = useState(1);
  const seen = useMemo(() => {
    const m = new Map<string, number>();
    log.filter((v) => v.counted).forEach((v) => m.set(v.who, v.t));
    return m;
  }, [log]);

  const push = (who: string, kind: Visit["kind"], at = clock) => {
    let counted = true;
    let reason = "Counted · new session";
    if (kind === "bot") { counted = false; reason = "Filtered · known crawler user agent"; }
    else if (kind === "owner") { counted = false; reason = "Filtered · signed-in owner"; }
    else {
      const last = seen.get(who);
      if (last !== undefined && at - last < 30) { counted = false; reason = `Filtered · same session (${at - last} min since last valid visit)`; }
    }
    setLog((l) => [{ id: seq + l.length, who, kind, counted, reason, t: at }, ...l].slice(0, 40));
    setSeq((s) => s + 1);
  };

  const raw = log.length;
  const valid = log.filter((v) => v.counted).length;
  const unique = new Set(log.filter((v) => v.counted).map((v) => v.who)).size;

  return (
    <section className="border border-champagne/30 p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-[9.5px] uppercase tracking-[0.24em] text-champagne">Simulated behaviour</p>
          <p className="display mt-2 text-3xl">Anti-spam demonstration</p>
          <p className="mt-2 max-w-xl text-[13px] text-silver">Trigger visits to one garment and watch how session de-duplication, bot detection and owner exclusion separate raw requests from valid visits. No real tracking or fingerprinting is involved.</p>
        </div>
        <div className="font-mono text-[12px] text-silver">Clock · +{clock} min</div>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <button className="btn btn-ghost btn-sm" onClick={() => push("Visitor A", "visitor")}>Visitor A opens page</button>
        <button className="btn btn-ghost btn-sm" onClick={() => { for (let i = 0; i < 5; i++) setTimeout(() => push("Visitor A", "repeat"), i * 60); }}>Visitor A refreshes ×5</button>
        <button className="btn btn-ghost btn-sm" onClick={() => push(`Visitor ${String.fromCharCode(66 + (seq % 20))}`, "visitor")}>New visitor</button>
        <button className="btn btn-ghost btn-sm" onClick={() => push("crawler", "bot")}>Bot request</button>
        <button className="btn btn-ghost btn-sm" onClick={() => push("owner", "owner")}>Owner checks own page</button>
        <button className="btn btn-ghost btn-sm" onClick={() => setClock((c) => c + 45)}>Advance 45 min</button>
        <button className="btn btn-quiet px-2 text-[10px] text-muted" onClick={() => { setLog([]); setClock(0); }}><RotateCcw size={12} /> Reset</button>
      </div>
      <div className="mt-6 grid grid-cols-3 gap-px bg-[#1c1c1c]">
        <Stat label="Raw requests" value={num(raw)} />
        <Stat label="Valid visits" value={num(valid)} />
        <Stat label="Est. unique" value={num(unique)} />
      </div>
      <ul className="mt-4 max-h-64 space-y-1 overflow-y-auto font-mono text-[11.5px]">
        <AnimatePresence initial={false}>
          {log.map((v) => (
            <motion.li key={v.id} layout initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25, ease: EASE_OUT }} className="flex gap-3">
              <span className="w-14 shrink-0 text-muted">+{v.t}m</span>
              <span className="w-24 shrink-0 text-silver">{v.who}</span>
              <span className={v.counted ? "text-ok" : "text-muted"}>{v.reason}</span>
            </motion.li>
          ))}
        </AnimatePresence>
        {log.length === 0 && <li className="text-muted">No requests yet.</li>}
      </ul>
      <p className="mt-4 text-[11px] text-muted">Production concept: anonymous visitor identifiers where permitted, session de-duplication, IP as a supporting signal, bot detection, rate limiting, owner exclusion and suspicious-traffic detection. A physical scan cannot be reliably told apart from a copied link.</p>
    </section>
  );
}

export function AdminSettings() {
  return (
    <>
      <PageHead eyebrow="Settings" title="Operations settings." />
      <Body className="max-w-2xl space-y-6 text-[14px] text-silver">
        <dl className="grid grid-cols-[200px_1fr] gap-y-3 border-y border-[#1c1c1c] py-5">
          <dt className="text-muted">Valid visit window</dt><dd>30 minutes per visitor session</dd>
          <dt className="text-muted">Rate limit</dt><dd>20 requests per minute per code</dd>
          <dt className="text-muted">Owner exclusion</dt><dd>Enabled where identifiable</dd>
          <dt className="text-muted">Allowed protocols</dt><dd>https, http</dd>
          <dt className="text-muted">Embedding</dt><dd>Disabled · explicit external links only</dd>
        </dl>
        <PrototypeNote>Illustrative configuration. No backend exists in this prototype.</PrototypeNote>
      </Body>
    </>
  );
}

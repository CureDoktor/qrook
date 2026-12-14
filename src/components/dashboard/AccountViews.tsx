"use client";

import { useShallow } from "zustand/react/shallow";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Plus, Copy, Pencil, Trash2, Eye, Layers, X } from "lucide-react";
import { useStore, useUser } from "@/lib/store";
import { ORDER_STAGES, PRODUCTS, PRODUCTION_STEPS, TEMPLATES, getProduct, orderStageFromProduction } from "@/lib/catalog";
import { RANGES, mergeSeries, series, sliceRange, summarize, type Range } from "@/lib/analytics";
import { Garment as GarmentArt } from "@/components/brand/Garment";
import { BrandedQR } from "@/components/brand/BrandedQR";
import { QSymbol } from "@/components/brand/Symbol";
import { ActivityChart, BarList, Sparkline, Stat } from "@/components/charts/Charts";
import { EmptyState, PrototypeNote, Segmented, StatusBadge } from "@/components/ui/bits";
import { ConfirmDialog } from "@/components/ui/Modal";
import { PhoneFrame, PublicIdentity } from "@/components/identity/PublicIdentity";
import { Body, PageHead } from "./Shell";
import { WardrobeCard } from "./WardrobeCard";
import { AssignIdentity } from "./AssignIdentity";
import { useMyGarments, useMyIdentities } from "./hooks";
import { cn, domainOf, eur, fmtDate, fmtDateTime, num } from "@/lib/utils";
import { EASE_IN_OUT, EASE_OUT, waveDelay } from "@/components/ui/motion";
import type { Garment, Identity } from "@/lib/types";

/* ---------------- Overview ---------------- */
export function AccountOverview() {
  const user = useUser()!;
  const garments = useMyGarments();
  const identities = useMyIdentities();
  const orders = useStore(useShallow((s) => s.orders.filter((o) => o.userId === user.id)));
  const visits = garments.reduce((a, g) => a + g.visits, 0);
  const clicks = garments.reduce((a, g) => a + g.clicks, 0);
  const pts = useMemo(() => sliceRange(mergeSeries(garments.map((g) => series(g.id, g.visits, g.clicks))), "30d"), [garments]);
  const recentG = [...garments].sort((a, b) => b.purchasedAt.localeCompare(a.purchasedAt)).slice(0, 3);
  const recentI = [...identities].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3);
  const activity = [
    ...identities.map((i) => ({ t: i.updatedAt, text: `${i.name} identity updated`, href: `/account/identities/${i.id}` })),
    ...orders.map((o) => ({ t: o.createdAt, text: `Order ${o.number} placed · ${o.lines.length} ${o.lines.length === 1 ? "garment" : "garments"}`, href: `/account/orders/${o.id}` })),
    ...garments.filter((g) => g.visits > 100).map((g) => ({ t: "2026-12-13T21:00:00Z", text: `${getProduct(g.productSlug)!.short} passed ${Math.floor(g.visits / 100) * 100} valid visits`, href: `/account/wardrobe/${g.id}` })),
  ]
    .sort((a, b) => b.t.localeCompare(a.t))
    .slice(0, 6);

  return (
    <>
      <PageHead eyebrow="Overview" title={`Good evening, ${user.name.split(" ")[0]}.`} sub="Your wardrobe at a glance." />
      <Body className="space-y-10">
        <div className="grid grid-cols-2 gap-px bg-[#1c1c1c] lg:grid-cols-4">
          <Stat label="Garments" value={num(garments.length)} sub="Owned QROOK" />
          <Stat label="Identities" value={num(identities.length)} sub="Digital identities" />
          <Stat label="Valid visits" value={num(visits)} sub="All time" hint="Deduplicated, bot-filtered visits" />
          <Stat label="Link clicks" value={num(clicks)} sub={visits ? `${Math.round((clicks / visits) * 100)}% click-through` : "—"} />
        </div>
        <section className="panel p-5 md:p-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="eyebrow">Last 30 days</p>
            <Link href="/account/analytics" className="text-[11px] uppercase tracking-[0.18em] text-silver hover:text-ivory">Analytics →</Link>
          </div>
          <ActivityChart data={pts} height={220} />
        </section>
        <div className="grid gap-6 xl:grid-cols-3">
          <section className="xl:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <p className="eyebrow">Recently purchased</p>
              <Link href="/account/wardrobe" className="text-[11px] uppercase tracking-[0.18em] text-silver hover:text-ivory">Wardrobe →</Link>
            </div>
            {recentG.length ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {recentG.map((g) => {
                  const p = getProduct(g.productSlug)!;
                  return (
                    <Link key={g.id} href={`/account/wardrobe/${g.id}`} className="group block">
                      <div className="overflow-hidden"><GarmentArt product={p} view="back" seed={g.code} className="w-full transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.03]" /></div>
                      <p className="mt-2 text-[13px]">{p.name}</p>
                      <p className="text-[11px] text-muted">{fmtDate(g.purchasedAt)}</p>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <EmptyState title="No garments yet." action={<Link href="/shop" className="btn btn-ghost btn-sm">Shop</Link>} />
            )}
          </section>
          <section>
            <p className="eyebrow mb-4">Recently updated identities</p>
            <ul className="divide-y divide-[#1c1c1c] border-y border-[#1c1c1c]">
              {recentI.map((i) => (
                <li key={i.id}>
                  <Link href={`/account/identities/${i.id}`} className="flex items-center justify-between py-3 text-[13px] hover:text-ivory">
                    <span><span className="block">{i.name}</span><span className="block text-[11px] text-muted">{i.primaryLabel} · {domainOf(i.primaryUrl)}</span></span>
                    <span className="text-[11px] text-muted">{fmtDate(i.updatedAt, { day: "numeric", month: "short" })}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="eyebrow mb-4 mt-8">Recent activity</p>
            <ul className="space-y-3">
              {activity.map((a, i) => (
                <li key={i} className="flex gap-3 text-[13px]">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-champagne/70" />
                  <Link href={a.href} className="flex-1 text-silver hover:text-ivory">{a.text}<span className="block text-[11px] text-muted">{fmtDateTime(a.t)}</span></Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <section className="relative overflow-hidden border border-[#1c1c1c] bg-[#0c0c0c] p-8 md:p-10">
          <div className="relative z-10 max-w-md">
            <p className="eyebrow">Collection 001</p>
            <p className="display mt-3 text-4xl">Rouge, Blush and Amethyst.</p>
            <p className="mt-3 text-[14px] text-silver">The women&apos;s signatures, now available. A considered gift, or a second identity.</p>
            <Link href="/shop/women" className="link-underline mt-6 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em]">Discover <ArrowRight size={12} /></Link>
          </div>
          <div className="absolute -bottom-10 right-0 hidden w-[340px] md:block">
            <GarmentArt product={PRODUCTS[4]} view="back" backdrop={false} className="w-full opacity-90" />
          </div>
        </section>
      </Body>
    </>
  );
}

/* ---------------- Wardrobe ---------------- */
export function Wardrobe() {
  const garments = useMyGarments();
  const identities = useMyIdentities();
  const assign = useStore((s) => s.assignIdentity);
  const setStatus = useStore((s) => s.setGarmentStatus);
  const toast = useStore((s) => s.toast);
  const router = useRouter();
  const [selecting, setSelecting] = useState(false);
  const [sel, setSel] = useState<string[]>([]);
  const [assignFor, setAssignFor] = useState<string[] | null>(null);
  const [filter, setFilter] = useState<"all" | "active" | "attention">("all");
  const list = garments.filter((g) => filter === "all" || (filter === "active" ? g.status === "active" : g.status !== "active"));

  return (
    <>
      <PageHead eyebrow="My Wardrobe" title="Your garments." sub="Each garment has its own permanent code. Connect it to any identity.">
        <button className={cn("btn btn-sm", selecting ? "btn-primary" : "btn-ghost")} onClick={() => { setSelecting((s) => !s); setSel([]); }}>
          <Layers size={13} /> {selecting ? "Done" : "Select"}
        </button>
        <Link href="/activate" className="btn btn-ghost btn-sm"><Plus size={13} /> Activate</Link>
      </PageHead>
      <Body>
        <div className="mb-6 flex items-center justify-between gap-4">
          <Segmented value={filter} onChange={setFilter} options={[{ value: "all", label: `All ${garments.length}` }, { value: "active", label: "Active" }, { value: "attention", label: "Needs attention" }]} />
        </div>
        {list.length === 0 ? (
          <EmptyState title="No garments here." body="Garments you buy or activate appear in your wardrobe." action={<Link href="/shop" className="btn btn-ghost btn-sm">Shop the collection</Link>} />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {list.map((g) => {
              const ident = identities.find((i) => i.id === g.identityId);
              return (
                <WardrobeCard
                  key={g.id}
                  g={g}
                  identity={ident}
                  href={`/account/wardrobe/${g.id}`}
                  selectable={selecting}
                  selected={sel.includes(g.id)}
                  onSelect={() => setSel((s) => (s.includes(g.id) ? s.filter((x) => x !== g.id) : [...s, g.id]))}
                  actions={[
                    { label: "View product", href: `/account/wardrobe/${g.id}` },
                    { label: "Change identity", onClick: () => setAssignFor([g.id]) },
                    ...(ident ? [{ label: "Edit identity", href: `/account/identities/${ident.id}` }] : [{ label: "Create identity", href: `/account/identities/new?garment=${g.id}` }]),
                    { label: "Preview public page", onClick: () => window.open(`/s/${g.code}`, "_blank") },
                    g.status === "paused"
                      ? { label: "Resume public experience", onClick: () => { setStatus(g.id, g.identityId ? "active" : "unconfigured"); toast({ title: "Public experience resumed" }); } }
                      : { label: "Pause public experience", onClick: () => { setStatus(g.id, "paused"); toast({ title: "Public experience paused", body: "Visitors now see a discreet unavailable page." }); } },
                    { label: "Transfer ownership", onClick: () => router.push(`/transfer?garment=${g.id}`) },
                  ]}
                />
              );
            })}
          </div>
        )}
      </Body>
      <AnimatePresence>
        {selecting && sel.length > 0 && (
          <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} transition={{ duration: 0.35, ease: EASE_OUT }} className="fixed inset-x-4 bottom-24 z-50 mx-auto flex max-w-lg items-center justify-between gap-3 border border-[#2a2a2a] bg-[#121212] px-4 py-3 shadow-[0_20px_60px_rgba(0,0,0,.6)] lg:bottom-8 lg:left-[260px]">
            <span className="text-[13px]"><span className="tabular text-champagne">{sel.length}</span> selected</span>
            <div className="flex gap-2">
              <button className="btn btn-quiet px-2 text-[10px]" onClick={() => setSel([])}><X size={13} /></button>
              <button className="btn btn-primary btn-sm" onClick={() => setAssignFor(sel)}>Assign identity</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AssignIdentity
        open={!!assignFor}
        onClose={() => setAssignFor(null)}
        identities={identities}
        current={assignFor?.length === 1 ? garments.find((g) => g.id === assignFor[0])?.identityId : undefined}
        count={assignFor?.length ?? 0}
        createHref="/account/identities/new"
        onAssign={(id) => {
          assign(assignFor!, id);
          const name = identities.find((i) => i.id === id)?.name;
          toast({ title: id ? `${assignFor!.length} ${assignFor!.length === 1 ? "garment" : "garments"} now use ${name}` : "Identity disconnected", body: "Public pages updated instantly." });
          setSel([]);
          setSelecting(false);
        }}
      />
    </>
  );
}

/* ---------------- Garment detail ---------------- */
export function GarmentDetail({ id }: { id: string }) {
  const user = useUser()!;
  const g = useStore((s) => s.garments.find((x) => x.id === id));
  const identities = useMyIdentities();
  const order = useStore((s) => s.orders.find((o) => o.id === g?.orderId));
  const assign = useStore((s) => s.assignIdentity);
  const setStatus = useStore((s) => s.setGarmentStatus);
  const toast = useStore((s) => s.toast);
  const [view, setView] = useState<"front" | "back">("back");
  const [assignOpen, setAssignOpen] = useState(false);
  const [range, setRange] = useState<Range>("30d");

  if (!g || g.ownerId !== user.id)
    return (
      <Body>
        <EmptyState title="Garment not found." body="It may have been transferred to a new owner." action={<Link href="/account/wardrobe" className="btn btn-ghost btn-sm">Back to wardrobe</Link>} />
      </Body>
    );

  const p = getProduct(g.productSlug)!;
  const ident = identities.find((i) => i.id === g.identityId);
  const pts = sliceRange(series(g.id, g.visits, g.clicks), range);
  const sum = summarize(pts, g.id);

  return (
    <>
      <PageHead eyebrow={`My Wardrobe · ${g.serial}`} title={p.name}>
        <StatusBadge status={g.status} />
      </PageHead>
      <Body className="space-y-10">
        <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] [&>*]:min-w-0">
          <div>
            <div className="relative overflow-hidden">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={view} initial={{ opacity: 0, filter: "blur(8px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(8px)" }} transition={{ duration: 0.35, ease: EASE_OUT }}>
                  <GarmentArt product={p} view={view} seed={g.code} className="w-full" />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-3 flex justify-center">
              <Segmented value={view} onChange={setView} options={[{ value: "front", label: "Front" }, { value: "back", label: "Back" }]} />
            </div>
          </div>
          <div className="space-y-6">
            {/* certificate */}
            <div className="relative overflow-hidden border border-[#2a2a2a] bg-[#0d0d0d] p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[9.5px] uppercase tracking-[0.26em] text-champagne">Digital certificate · concept</p>
                  <p className="display mt-3 text-3xl">{p.name}</p>
                  <p className="text-[12px] text-silver">Collection 001 / The Original</p>
                </div>
                <QSymbol size={20} color="#B9A17A" />
              </div>
              <dl className="mt-6 grid grid-cols-[110px_1fr] gap-y-1.5 text-[12px]">
                <dt className="text-muted">Serial</dt><dd className="font-mono">{g.serial}</dd>
                <dt className="text-muted">Public code</dt><dd className="font-mono">qrook.com/s/{g.code}</dd>
                <dt className="text-muted">Size</dt><dd>{g.size}</dd>
                <dt className="text-muted">Registered to</dt><dd>{user.name}</dd>
                <dt className="text-muted">Since</dt><dd>{fmtDate(g.purchasedAt)}</dd>
              </dl>
              <div className="absolute -bottom-6 -right-6 opacity-20"><BrandedQR seed={g.code} fg={p.qrColor} size={130} /></div>
            </div>
            <PrototypeNote>This certificate confirms the garment is registered in QROOK to your account. A QR code alone cannot prove that a physical garment is genuine.</PrototypeNote>
            <dl className="grid grid-cols-[130px_1fr] gap-y-2 border-y border-[#1c1c1c] py-5 text-[13px]">
              <dt className="text-muted">Order</dt><dd>{order ? <Link href={`/account/orders/${order.id}`} className="underline-offset-4 hover:underline">{order.number}</Link> : "Activated gift"}</dd>
              <dt className="text-muted">Purchased</dt><dd>{fmtDate(g.purchasedAt)}</dd>
              <dt className="text-muted">Price</dt><dd>{eur(p.price)}</dd>
              <dt className="text-muted">Production</dt><dd>{PRODUCTION_STEPS[g.production]}</dd>
              {g.giftMessage && <><dt className="text-muted">Gift message</dt><dd className="italic">“{g.giftMessage}”</dd></>}
            </dl>
            <div>
              <p className="eyebrow mb-3">Connected identity</p>
              <div className="flex items-center justify-between gap-3 border border-[#1f1f1f] p-4">
                <div className="min-w-0">
                  <p className="text-[14px]">{ident ? ident.name : "No identity connected"}</p>
                  <p className="truncate text-[12px] text-muted">{ident ? `${ident.primaryLabel} · ${domainOf(ident.primaryUrl)}` : "Visitors see “A new identity awaits.”"}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {ident && <Link href={`/account/identities/${ident.id}`} className="btn btn-ghost btn-sm">Edit</Link>}
                  <button className="btn btn-primary btn-sm" onClick={() => setAssignOpen(true)}>{ident ? "Change" : "Connect"}</button>
                </div>
              </div>
            </div>
            <div>
              <p className="eyebrow mb-3">Ownership controls</p>
              <div className="flex flex-wrap gap-2">
                {g.status === "paused" ? (
                  <button className="btn btn-ghost btn-sm" onClick={() => { setStatus(g.id, g.identityId ? "active" : "unconfigured"); toast({ title: "Public experience resumed" }); }}>Resume public page</button>
                ) : (
                  <button className="btn btn-ghost btn-sm" onClick={() => { setStatus(g.id, "paused"); toast({ title: "Public experience paused" }); }}>Pause public page</button>
                )}
                <Link href={`/transfer?garment=${g.id}`} className="btn btn-ghost btn-sm">Transfer ownership</Link>
                <a href={`/s/${g.code}`} target="_blank" className="btn btn-ghost btn-sm"><Eye size={13} /> Open public page</a>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-center gap-3">
            <p className="eyebrow">Public page</p>
            <PhoneFrame scale={0.78}>
              {g.status === "paused" ? (
                <div className="flex min-h-[620px] flex-col items-center justify-center bg-obsidian px-8 text-center"><QSymbol size={22} color="#444" /><p className="display mt-8 text-3xl">Temporarily unavailable.</p></div>
              ) : ident ? (
                <PublicIdentity identity={ident} preview animate={false} productLabel={`${p.name} · ${g.serial.split("-").pop()}`} />
              ) : (
                <div className="flex min-h-[620px] flex-col items-center justify-center bg-obsidian px-8 text-center"><QSymbol size={22} color="#444" /><p className="display mt-8 text-3xl">A new identity awaits.</p></div>
              )}
            </PhoneFrame>
          </div>
        </div>
        <section className="panel p-5 md:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="eyebrow">Garment analytics</p>
            <RangeSelect value={range} onChange={setRange} />
          </div>
          <div className="mb-6 grid grid-cols-2 gap-px bg-[#1c1c1c] md:grid-cols-4">
            <Stat label="Valid visits" value={num(sum.visits)} />
            <Stat label="Est. unique visitors" value={num(sum.unique)} />
            <Stat label="Link clicks" value={num(sum.clicks)} />
            <Stat label="Click-through" value={`${Math.round(sum.ctr * 100)}%`} />
          </div>
          <ActivityChart data={pts} />
        </section>
      </Body>
      <AssignIdentity
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        identities={identities}
        current={g.identityId}
        count={1}
        createHref={`/account/identities/new?garment=${g.id}`}
        onAssign={(iid) => {
          assign([g.id], iid);
          toast({ title: iid ? "Identity connected" : "Identity disconnected", body: "The public page updated instantly." });
        }}
      />
    </>
  );
}

export function RangeSelect({ value, onChange }: { value: Range; onChange: (r: Range) => void }) {
  return (
    <div className="no-scrollbar max-w-full overflow-x-auto">
      <Segmented value={value} onChange={onChange} options={RANGES.map((r) => ({ value: r.key, label: r.key === "all" ? "All time" : r.key }))} />
    </div>
  );
}

/* ---------------- Identities ---------------- */
export function IdentitiesList() {
  const identities = useMyIdentities();
  const garments = useMyGarments();
  const duplicate = useStore((s) => s.duplicateIdentity);
  const del = useStore((s) => s.deleteIdentity);
  const assign = useStore((s) => s.assignIdentity);
  const toast = useStore((s) => s.toast);
  const [confirm, setConfirm] = useState<Identity | null>(null);

  return (
    <>
      <PageHead eyebrow="Digital Identities" title="Your identities." sub="Identities are independent of garments. Edit one and every connected garment updates.">
        <Link href="/account/identities/new" className="btn btn-primary btn-sm"><Plus size={13} /> New identity</Link>
      </PageHead>
      <Body>
        {identities.length === 0 ? (
          <EmptyState title="No identities yet." body="Create one to connect it to your garments." action={<Link href="/account/identities/new" className="btn btn-primary btn-sm">Create identity</Link>} />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {identities.map((i, idx) => {
              const linked = garments.filter((g) => g.identityId === i.id);
              return (
                <motion.article key={i.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.04, duration: 0.5, ease: EASE_OUT }} className="flex gap-5 border border-[#1c1c1c] bg-ink p-5">
                  <div className="pointer-events-none hidden h-[200px] w-[100px] shrink-0 overflow-hidden rounded-[14px] border border-[#2a2a2a] sm:block">
                    <div className="origin-top-left scale-[0.333]" style={{ width: 300, height: 600 }}>
                      <PublicIdentity identity={i} preview animate={false} />
                    </div>
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[16px]">{i.name}</p>
                        <p className="text-[11px] uppercase tracking-[0.16em] text-muted">{TEMPLATES[i.template].label}</p>
                      </div>
                      {i.moderation === "disabled" && <StatusBadge status="bad" label="Disabled" />}
                    </div>
                    <p className="mt-3 truncate text-[13px] text-silver">{i.displayName} · {i.primaryLabel}</p>
                    <p className="truncate font-mono text-[11px] text-muted">{domainOf(i.primaryUrl)}</p>
                    <p className="mt-3 text-[12px] text-silver">{linked.length ? `Connected to ${linked.length} ${linked.length === 1 ? "garment" : "garments"}` : "Not connected"}</p>
                    <div className="mt-auto flex flex-wrap gap-1 pt-4">
                      <Link href={`/account/identities/${i.id}`} className="btn btn-ghost btn-sm px-3"><Pencil size={12} /> Edit</Link>
                      <button className="btn btn-ghost btn-sm px-3" onClick={() => { const c = duplicate(i.id); if (c) toast({ title: "Identity duplicated", body: c.name }); }}><Copy size={12} /> Duplicate</button>
                      <button className="btn btn-ghost btn-sm px-3" aria-label="Delete" onClick={() => setConfirm(i)}><Trash2 size={12} /></button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </Body>
      {confirm && (() => {
        const linked = garments.filter((g) => g.identityId === confirm.id);
        return (
          <ConfirmDialog
            open
            onClose={() => setConfirm(null)}
            title={linked.length ? "This identity is in use." : `Delete ${confirm.name}?`}
            tone="danger"
            confirmLabel={linked.length ? `Disconnect ${linked.length} and delete` : "Delete identity"}
            body={
              linked.length ? (
                <>
                  <p>{confirm.name} is connected to {linked.length} {linked.length === 1 ? "garment" : "garments"}: {linked.map((g) => getProduct(g.productSlug)!.short).join(", ")}.</p>
                  <p className="mt-2">Reassign them from My Wardrobe first, or disconnect them now. Disconnected garments show “A new identity awaits.”</p>
                </>
              ) : (
                "This cannot be undone."
              )
            }
            onConfirm={() => {
              if (linked.length) assign(linked.map((g) => g.id), null);
              del(confirm.id);
              toast({ title: "Identity deleted" });
            }}
          />
        );
      })()}
    </>
  );
}

/* ---------------- Analytics ---------------- */
export function AnalyticsView({ garments, identities, title, eyebrow }: { garments: Garment[]; identities: Identity[]; title: string; eyebrow: string }) {
  const [range, setRange] = useState<Range>("30d");
  const per = useMemo(() => garments.map((g) => ({ g, s: series(g.id, g.visits, g.clicks) })), [garments]);
  const merged = useMemo(() => sliceRange(mergeSeries(per.map((x) => x.s)), range), [per, range]);
  const sum = summarize(merged, eyebrow);
  const byGarment = per
    .map(({ g, s }) => {
      const r = sliceRange(s, range);
      return { label: getProduct(g.productSlug)!.name, sub: `/s/${g.code}`, value: r.reduce((a, p) => a + p.visits, 0), secondary: r.reduce((a, p) => a + p.clicks, 0) };
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);
  const byIdentity = identities
    .map((i) => {
      const rows = per.filter((x) => x.g.identityId === i.id).map((x) => sliceRange(x.s, range));
      return { label: i.name, sub: `${rows.length} ${rows.length === 1 ? "garment" : "garments"}`, value: rows.flat().reduce((a, p) => a + p.visits, 0), secondary: rows.flat().reduce((a, p) => a + p.clicks, 0) };
    })
    .filter((r) => r.value > 0)
    .sort((a, b) => b.value - a.value);
  const prevSum = summarize(sliceRange(mergeSeries(per.map((x) => x.s)), range === "7d" ? "30d" : "90d"), eyebrow);
  void prevSum;
  return (
    <>
      <PageHead eyebrow={eyebrow} title={title}>
        <RangeSelect value={range} onChange={setRange} />
      </PageHead>
      <Body className="space-y-8">
        <div className="grid grid-cols-2 gap-px bg-[#1c1c1c] lg:grid-cols-4">
          <Stat label="Valid visits" value={num(sum.visits)} sub={RANGES.find((r) => r.key === range)!.label} />
          <Stat label="Est. unique visitors" value={num(sum.unique)} sub="Estimate, not a headcount" />
          <Stat label="Link clicks" value={num(sum.clicks)} />
          <Stat label="Click-through rate" value={`${(sum.ctr * 100).toFixed(1)}%`} />
        </div>
        <section className="panel p-5 md:p-6">
          <p className="eyebrow mb-5">Activity over time</p>
          <ActivityChart data={merged} height={280} />
        </section>
        <div className="grid gap-6 lg:grid-cols-2">
          <section className="panel p-5 md:p-6">
            <p className="eyebrow mb-5">Performance by garment</p>
            {byGarment.length ? <BarList rows={byGarment} /> : <p className="text-[13px] text-muted">No data yet.</p>}
          </section>
          <section className="panel p-5 md:p-6">
            <p className="eyebrow mb-5">Performance by identity</p>
            {byIdentity.length ? <BarList rows={byIdentity} /> : <p className="text-[13px] text-muted">No data yet.</p>}
          </section>
        </div>
        <PrototypeNote>
          Simulated data. Valid visits exclude obvious bots, rapid repeats and identifiable owner visits. Estimated unique visitors are an estimate, not a count of distinct people. QROOK cannot reliably distinguish a physical scan from a copied link being opened.
        </PrototypeNote>
      </Body>
    </>
  );
}

export function AccountAnalytics() {
  const garments = useMyGarments();
  const identities = useMyIdentities();
  return <AnalyticsView garments={garments} identities={identities} title="Engagement." eyebrow="Analytics" />;
}

/* ---------------- Orders ---------------- */
export function OrdersList() {
  const user = useUser()!;
  const orders = useStore(useShallow((s) => s.orders.filter((o) => o.userId === user.id)));
  const garments = useStore((s) => s.garments);
  return (
    <>
      <PageHead eyebrow="Orders" title="Order history." />
      <Body>
        {orders.length === 0 ? (
          <EmptyState title="No orders yet." action={<Link href="/shop" className="btn btn-ghost btn-sm">Shop</Link>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[13px]">
              <thead className="text-[10.5px] uppercase tracking-[0.16em] text-muted">
                <tr className="border-b border-[#1c1c1c]"><th className="py-3 font-normal">Order</th><th className="font-normal">Date</th><th className="font-normal">Products</th><th className="font-normal">Amount</th><th className="font-normal">Status</th><th className="font-normal">Gifts</th></tr>
              </thead>
              <tbody>
                {orders.map((o) => {
                  const st = orderStageFromProduction(Math.min(...o.lines.map((l) => garments.find((g) => g.id === l.garmentId)?.production ?? 8)));
                  const gifts = o.lines.filter((l) => l.ownership === "gift").length;
                  return (
                    <tr key={o.id} className="border-b border-[#1c1c1c] transition-colors hover:bg-[#0f0f0f]">
                      <td className="py-4"><Link href={`/account/orders/${o.id}`} className="font-mono underline-offset-4 hover:underline">{o.number}</Link></td>
                      <td>{fmtDate(o.createdAt)}</td>
                      <td>
                        <div className="flex -space-x-2">
                          {o.lines.slice(0, 4).map((l) => <div key={l.garmentId} className="w-8 ring-2 ring-obsidian"><GarmentArt product={getProduct(l.productSlug)!} view="front" className="w-full" /></div>)}
                        </div>
                      </td>
                      <td className="tabular">{eur(o.total)}</td>
                      <td><StatusBadge status={st >= 6 ? "ok" : st >= 5 ? "neutral" : "warn"} label={ORDER_STAGES[st]} /></td>
                      <td className="text-silver">{gifts ? `${gifts} gift${gifts > 1 ? "s" : ""}` : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Body>
    </>
  );
}

export function OrderDetail({ id }: { id: string }) {
  const user = useUser()!;
  const order = useStore((s) => s.orders.find((o) => o.id === id));
  const garments = useStore((s) => s.garments);
  const codes = useStore((s) => s.activationCodes);
  if (!order || order.userId !== user.id)
    return (
      <Body>
        <EmptyState title="Order not found." action={<Link href="/account/orders" className="btn btn-ghost btn-sm">All orders</Link>} />
      </Body>
    );
  const minStep = Math.min(...order.lines.map((l) => garments.find((g) => g.id === l.garmentId)?.production ?? 8));
  const stage = orderStageFromProduction(minStep);
  return (
    <>
      <PageHead eyebrow={`Order · ${fmtDate(order.createdAt)}`} title={order.number}>
        <StatusBadge status={stage >= 6 ? "ok" : "warn"} label={ORDER_STAGES[stage]} />
      </PageHead>
      <Body className="space-y-10">
        <section>
          <p className="eyebrow mb-6">Progress</p>
          <ol className="grid gap-4 sm:grid-cols-7 sm:gap-0">
            {ORDER_STAGES.map((s, i) => (
              <li key={s} className="relative flex items-center gap-3 sm:flex-col sm:items-start sm:gap-3">
                <div className="flex w-full items-center">
                  <span className={cn("relative z-10 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[10px] transition-colors duration-500", i <= stage ? "border-champagne bg-champagne text-obsidian" : "border-[#333] text-muted")}>{i + 1}</span>
                  {i < ORDER_STAGES.length - 1 && (
                    <span className="hidden h-px flex-1 bg-[#262626] sm:block">
                      <motion.span className="block h-full origin-left bg-champagne" initial={{ scaleX: 0 }} animate={{ scaleX: i < stage ? 1 : 0 }} transition={{ duration: 0.5, delay: waveDelay(i, 0.06), ease: EASE_IN_OUT }} />
                    </span>
                  )}
                </div>
                <span className={cn("text-[12px] sm:pr-3", i <= stage ? "text-ivory" : "text-muted")}>{s}</span>
              </li>
            ))}
          </ol>
        </section>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_340px] [&>*]:min-w-0">
          <ul className="divide-y divide-[#1c1c1c] border-y border-[#1c1c1c]">
            {order.lines.map((l) => {
              const g = garments.find((x) => x.id === l.garmentId);
              const p = getProduct(l.productSlug)!;
              const ac = codes.find((c) => c.garmentId === l.garmentId);
              return (
                <li key={l.garmentId} className="grid grid-cols-[72px_1fr] gap-4 py-4 sm:grid-cols-[72px_1fr_auto]">
                  <GarmentArt product={p} view="back" seed={g?.code} className="w-full" />
                  <div className="text-[13px]">
                    <p className="text-[14px]">{p.name} · {l.size}</p>
                    <p className="font-mono text-[11px] text-muted">{g?.serial}</p>
                    <p className="mt-1 text-silver">{l.ownership === "gift" ? `Gift for ${l.giftRecipient ?? "recipient"} · ${l.presentation}` : l.identityLabel}</p>
                    {l.giftMessage && <p className="mt-1 italic text-muted">“{l.giftMessage}”</p>}
                    <p className="mt-1 text-[11px] text-muted">{g ? PRODUCTION_STEPS[g.production] : ""}</p>
                  </div>
                  <div className="col-span-2 text-[12px] sm:col-span-1 sm:text-right">
                    <p className="tabular">{eur(l.price)}</p>
                    {l.ownership === "gift" && <p className={cn("mt-1", ac?.redeemed ? "text-ok" : "text-champagne")}>{ac?.redeemed ? "Claimed by recipient" : "Awaiting activation"}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
          <aside className="panel h-max space-y-2 p-6 text-[13px]">
            <div className="flex justify-between"><span className="text-silver">Subtotal</span><span className="tabular">{eur(order.subtotal)}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-champagne"><span>{order.discountLabel}</span><span className="tabular">−{eur(order.discount)}</span></div>}
            {order.giftWrap > 0 && <div className="flex justify-between"><span className="text-silver">Gift presentation</span><span className="tabular">{eur(order.giftWrap)}</span></div>}
            <div className="flex justify-between"><span className="text-silver">{order.shipping.label}</span><span className="tabular">{eur(order.shipping.price)}</span></div>
            <div className="flex justify-between border-t border-[#222] pt-2 text-[15px]"><span>Total</span><span className="tabular">{eur(order.total)}</span></div>
            <p className="pt-4 text-[10.5px] uppercase tracking-[0.18em] text-muted">Delivery</p>
            <p className="text-silver">{order.delivery.firstName} {order.delivery.lastName}<br />{order.delivery.street}<br />{order.delivery.postal} {order.delivery.city}, {order.delivery.country}</p>
            <p className="pt-2 text-silver">{order.shipping.eta} · {order.payment}</p>
          </aside>
        </div>
      </Body>
    </>
  );
}

/* ---------------- Settings ---------------- */
export function AccountSettings() {
  const user = useUser()!;
  const toast = useStore((s) => s.toast);
  const logout = useStore((s) => s.logout);
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [prefs, setPrefs] = useState({ excludeOwn: true, monthly: true, launches: false, showSerial: true });
  return (
    <>
      <PageHead eyebrow="Settings" title="Account settings." />
      <Body className="max-w-2xl space-y-10">
        <section className="space-y-6">
          <p className="eyebrow">Profile</p>
          <div>
            <label className="label" htmlFor="sn">Name</label>
            <input id="sn" className="field" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <p className="label">Email</p>
            <p className="border-b border-[#222] py-3 text-[15px] text-silver">{user.email}</p>
          </div>
          <button className="btn btn-primary btn-sm" onClick={() => { useStore.setState((s) => ({ users: s.users.map((u) => (u.id === user.id ? { ...u, name } : u)) })); toast({ title: "Profile saved" }); }}>Save</button>
        </section>
        <section>
          <p className="eyebrow mb-4">Preferences</p>
          {([
            ["excludeOwn", "Exclude my own visits from analytics", "Where identifiable, visits from your signed-in devices are not counted."],
            ["showSerial", "Show garment number on public pages", "A discreet serial reference at the bottom of your public page."],
            ["monthly", "Monthly engagement summary", "A short summary of visits and clicks."],
            ["launches", "Private collection previews", "Hear about new collections first."],
          ] as const).map(([k, t, d]) => (
            <label key={k} className="flex cursor-pointer items-start justify-between gap-6 border-b border-[#1c1c1c] py-4">
              <span><span className="block text-[14px]">{t}</span><span className="block text-[12px] text-muted">{d}</span></span>
              <input type="checkbox" className="peer sr-only" checked={prefs[k]} onChange={() => setPrefs({ ...prefs, [k]: !prefs[k] })} />
              <span className={cn("relative mt-1 h-5 w-9 shrink-0 rounded-full transition-colors duration-200 peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-champagne", prefs[k] ? "bg-champagne" : "bg-[#2a2a2a]")}>
                <span className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-ivory transition-transform duration-200 ease-[var(--ease-out)]", prefs[k] ? "translate-x-[18px]" : "translate-x-0.5")} />
              </span>
            </label>
          ))}
        </section>
        <section>
          <p className="eyebrow mb-4">Session</p>
          <button className="btn btn-ghost btn-sm" onClick={() => { logout(); router.push("/"); }}>Sign out</button>
          <PrototypeNote className="mt-6">Settings are illustrative. Authentication is simulated in this browser.</PrototypeNote>
        </section>
      </Body>
    </>
  );
}

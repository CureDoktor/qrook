"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LayoutGrid, FolderOpen, Shirt, Fingerprint, Users, BarChart3, Package, Settings, Plus, ArrowLeft, Pause, Play, Pencil, X } from "lucide-react";
import { useStore, useUser } from "@/lib/store";
import { TEMPLATES, getProduct, PRODUCTS } from "@/lib/catalog";
import { mergeSeries, series, sliceRange, summarize, type Range } from "@/lib/analytics";
import { Garment as GarmentArt } from "@/components/brand/Garment";
import { QSymbol } from "@/components/brand/Symbol";
import { ActivityChart, BarList, Stat } from "@/components/charts/Charts";
import { EmptyState, PrototypeNote, StatusBadge, Swatch } from "@/components/ui/bits";
import { Modal } from "@/components/ui/Modal";
import { PublicIdentity } from "@/components/identity/PublicIdentity";
import { AuthGate, Body, DashboardShell, PageHead, type NavItem } from "./Shell";
import { AssignIdentity } from "./AssignIdentity";
import { AnalyticsView, RangeSelect } from "./AccountViews";
import { IdentityEditor } from "./IdentityEditor";
import { useWorkspaceData } from "./hooks";
import { cn, domainOf, fmtDate, num, eur } from "@/lib/utils";
import { EASE_OUT } from "@/components/ui/motion";
import type { Collection, Garment } from "@/lib/types";

const useWsId = () => (useParams<{ id: string }>().id ?? "studio-north");

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const id = useWsId();
  const user = useUser();
  const ws = useStore((s) => s.workspaces.find((w) => w.id === id));
  const loginDemo = useStore((s) => s.loginDemo);
  const switchWs = useStore((s) => s.switchWorkspace);
  const base = `/workspace/${id}`;
  const nav: NavItem[] = [
    { href: base, label: "Overview", icon: LayoutGrid, exact: true, primary: true },
    { href: `${base}/collections`, label: "Collections", icon: FolderOpen, primary: true },
    { href: `${base}/products`, label: "Products", icon: Shirt, primary: true },
    { href: `${base}/identities`, label: "Digital Identities", icon: Fingerprint },
    { href: `${base}/members`, label: "Team Members", icon: Users, primary: true },
    { href: `${base}/analytics`, label: "Analytics", icon: BarChart3 },
    { href: `${base}/orders`, label: "Orders", icon: Package },
    { href: `${base}/settings`, label: "Settings", icon: Settings },
  ];
  return (
    <AuthGate next={base}>
      {!ws || !user?.workspaceIds.includes(id) ? (
        <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
          <QSymbol size={28} />
          <h1 className="display mt-8 text-4xl">No access to this workspace.</h1>
          <p className="mt-3 text-[14px] text-silver">Studio North is the demo company workspace, administered by the demo account.</p>
          <button className="btn btn-primary mt-8" onClick={() => { loginDemo(); switchWs("studio-north"); }}>Enter as demo administrator</button>
        </div>
      ) : (
        <DashboardShell title={ws.name} nav={nav} current={id} variant="company">
          {children}
        </DashboardShell>
      )}
    </AuthGate>
  );
}

/* ---------------- Overview ---------------- */
export function WorkspaceOverview() {
  const id = useWsId();
  const ws = useStore((s) => s.workspaces.find((w) => w.id === id))!;
  const { garments, collections, identities, members } = useWorkspaceData(id);
  const assigned = garments.filter((g) => g.identityId).length;
  const visits = garments.reduce((a, g) => a + g.visits, 0);
  const pts = useMemo(() => sliceRange(mergeSeries(garments.filter((g) => g.visits).map((g) => series(g.id, g.visits, g.clicks))), "30d"), [garments]);
  return (
    <>
      <PageHead eyebrow={`${ws.plan} · Company workspace`} title={ws.name} sub={ws.tagline}>
        <Link href={`/workspace/${id}/collections`} className="btn btn-primary btn-sm">Manage collections</Link>
      </PageHead>
      <Body className="space-y-10">
        <div className="grid grid-cols-2 gap-px bg-[#1c1c1c] lg:grid-cols-4">
          <Stat label="Physical products" value={num(garments.length)} sub={`${collections.length} collections`} />
          <Stat label="Assigned garments" value={num(assigned)} sub={`${identities.length} identities`} />
          <Stat label="Available garments" value={num(garments.length - assigned)} sub="Ready to assign" />
          <Stat label="Valid visits" value={num(visits)} sub="All time" />
        </div>
        <section className="panel p-5 md:p-6">
          <p className="eyebrow mb-4">Workspace activity · last 30 days</p>
          <ActivityChart data={pts} height={220} />
        </section>
        <section>
          <p className="eyebrow mb-4">Collections</p>
          <div className="grid gap-4 md:grid-cols-3">
            {collections.map((c) => <CollectionCard key={c.id} c={c} garments={garments.filter((g) => g.collectionId === c.id)} />)}
          </div>
        </section>
        <section className="grid gap-6 md:grid-cols-2">
          <div className="panel p-6">
            <p className="eyebrow mb-4">Team</p>
            <p className="text-[14px] text-silver">{members.length} members · {members.filter((m) => m.invited).length} invited to manage their own profile</p>
            <Link href={`/workspace/${id}/members`} className="link-underline mt-4 inline-block text-[11px] uppercase tracking-[0.2em]">Manage members</Link>
          </div>
          <div className="panel p-6">
            <p className="eyebrow mb-4">Separated by design</p>
            <p className="text-[14px] text-silver">Company garments live here. Your personal garments stay in your personal wardrobe. Switch between them from the workspace menu.</p>
            <Link href="/account/wardrobe" className="link-underline mt-4 inline-block text-[11px] uppercase tracking-[0.2em]">Personal wardrobe</Link>
          </div>
        </section>
      </Body>
    </>
  );
}

function CollectionCard({ c, garments }: { c: Collection; garments: Garment[] }) {
  const id = useWsId();
  const ident = useStore((s) => s.identities.find((i) => i.id === c.identityId));
  const products = Array.from(new Set(garments.map((g) => g.productSlug)));
  const assigned = garments.filter((g) => g.identityId).length;
  return (
    <Link href={`/workspace/${id}/collections?c=${c.id}`} className="group block border border-[#1c1c1c] bg-ink transition-colors hover:border-[#333]">
      <div className="flex gap-1 overflow-hidden bg-[#0c0c0c] p-3">
        {products.slice(0, 4).map((s) => <div key={s} className="w-1/4"><GarmentArt product={getProduct(s)!} view="back" seed={c.id} backdrop={false} className="w-full transition-transform duration-700 ease-[var(--ease-out)] group-hover:-translate-y-1" /></div>)}
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[15px]">{c.name}</p>
          {c.paused ? <StatusBadge status="paused" /> : <StatusBadge status="ok" label={c.mode} />}
        </div>
        <p className="mt-1 text-[12px] text-silver">{garments.length} garments · {assigned} assigned</p>
        <p className="mt-3 truncate text-[12px] text-muted">→ {ident ? `${ident.name} · ${domainOf(ident.primaryUrl)}` : "No shared destination"}</p>
      </div>
    </Link>
  );
}

/* ---------------- Collections ---------------- */
export function WorkspaceCollections() {
  const id = useWsId();
  const sel = useSearchParams().get("c");
  const { garments, collections } = useWorkspaceData(id);
  const c = collections.find((x) => x.id === sel);
  if (c) return <CollectionDetail c={c} />;
  return (
    <>
      <PageHead eyebrow="Collections" title="Collections." sub="Group garments by team, event or campaign. Change a whole collection's destination in one step." />
      <Body>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {collections.map((x) => <CollectionCard key={x.id} c={x} garments={garments.filter((g) => g.collectionId === x.id)} />)}
        </div>
      </Body>
    </>
  );
}

function CollectionDetail({ c }: { c: Collection }) {
  const id = useWsId();
  const router = useRouter();
  const { garments: all, identities, members } = useWorkspaceData(id);
  const garments = all.filter((g) => g.collectionId === c.id);
  const ident = identities.find((i) => i.id === c.identityId);
  const setColIdentity = useStore((s) => s.setCollectionIdentity);
  const setPaused = useStore((s) => s.setCollectionPaused);
  const assign = useStore((s) => s.assignIdentity);
  const toast = useStore((s) => s.toast);
  const [sel, setSel] = useState<string[]>([]);
  const [filter, setFilter] = useState<"all" | "assigned" | "available">("all");
  const [prod, setProd] = useState("all");
  const [modal, setModal] = useState<"shared" | "selected" | null>(null);
  const [range, setRange] = useState<Range>("30d");
  const list = garments.filter((g) => (filter === "all" || (filter === "assigned" ? !!g.identityId : !g.identityId)) && (prod === "all" || g.productSlug === prod));
  const pts = useMemo(() => sliceRange(mergeSeries(garments.filter((g) => g.visits).map((g) => series(g.id, g.visits, g.clicks))), range), [garments, range]);
  const sum = summarize(pts, c.id);
  const allSel = list.length > 0 && list.every((g) => sel.includes(g.id));

  return (
    <>
      <PageHead eyebrow={`Collection · ${c.mode} mode`} title={c.name} sub={c.description}>
        <button onClick={() => router.push(`/workspace/${id}/collections`)} className="btn btn-ghost btn-sm"><ArrowLeft size={13} /> All</button>
        <button className="btn btn-ghost btn-sm" onClick={() => { setPaused(c.id, !c.paused); toast({ title: c.paused ? "Collection resumed" : "Collection paused", body: c.paused ? "Public pages are live again." : `${garments.length} public pages now show “Temporarily unavailable”.` }); }}>
          {c.paused ? <><Play size={12} /> Resume</> : <><Pause size={12} /> Pause collection</>}
        </button>
        <button className="btn btn-primary btn-sm" onClick={() => setModal("shared")}>Change shared destination</button>
      </PageHead>
      <Body className="space-y-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px] [&>*]:min-w-0">
          <section className="panel p-5 md:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="eyebrow">Collection analytics</p>
              <RangeSelect value={range} onChange={setRange} />
            </div>
            <div className="mb-5 grid grid-cols-3 gap-px bg-[#1c1c1c]">
              <Stat label="Valid visits" value={num(sum.visits)} />
              <Stat label="Link clicks" value={num(sum.clicks)} />
              <Stat label="CTR" value={`${Math.round(sum.ctr * 100)}%`} />
            </div>
            <ActivityChart data={pts} height={200} />
          </section>
          <section className="border border-[#1c1c1c]">
            <p className="eyebrow px-5 pt-5">Shared destination</p>
            {ident ? (
              <>
                <p className="px-5 pt-2 text-[14px]">{ident.name}</p>
                <p className="px-5 font-mono text-[11px] text-muted">{domainOf(ident.primaryUrl)}</p>
                <div className="pointer-events-none mx-5 my-4 h-[230px] overflow-hidden rounded-[12px] border border-[#2a2a2a]">
                  <div className="origin-top-left scale-[0.62]" style={{ width: 450 }}><PublicIdentity identity={ident} preview animate={false} /></div>
                </div>
                <div className="flex gap-2 px-5 pb-5">
                  <Link href={`/workspace/${id}/identities/${ident.id}`} className="btn btn-ghost btn-sm flex-1"><Pencil size={12} /> Edit identity</Link>
                </div>
              </>
            ) : (
              <p className="p-5 text-[13px] text-muted">None set.</p>
            )}
          </section>
        </div>

        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <select aria-label="Filter by status" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className="field-box w-auto py-2 text-[12px] [&>option]:bg-[#111]">
                <option value="all">All garments ({garments.length})</option>
                <option value="assigned">Assigned</option>
                <option value="available">Available</option>
              </select>
              <select aria-label="Filter by product" value={prod} onChange={(e) => setProd(e.target.value)} className="field-box w-auto py-2 text-[12px] [&>option]:bg-[#111]">
                <option value="all">All products</option>
                {Array.from(new Set(garments.map((g) => g.productSlug))).map((s) => <option key={s} value={s}>{getProduct(s)!.short}</option>)}
              </select>
            </div>
            <p className="text-[12px] text-muted">{sel.length} selected</p>
          </div>
          <GarmentTable list={list} sel={sel} setSel={setSel} allSel={allSel} identities={identities} members={members} />
        </section>
      </Body>
      <AnimatePresence>
        {sel.length > 0 && (
          <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} transition={{ duration: 0.35, ease: EASE_OUT }} className="fixed inset-x-4 bottom-24 z-50 mx-auto flex max-w-lg items-center justify-between gap-3 border border-[#2a2a2a] bg-[#121212] px-4 py-3 shadow-[0_20px_60px_rgba(0,0,0,.6)] lg:bottom-8 lg:left-[260px]">
            <span className="text-[13px]"><span className="tabular text-champagne">{sel.length}</span> garments selected</span>
            <div className="flex gap-2">
              <button className="p-2 text-silver" aria-label="Clear selection" onClick={() => setSel([])}><X size={14} /></button>
              <button className="btn btn-primary btn-sm" onClick={() => setModal("selected")}>Assign identity</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AssignIdentity
        open={modal !== null}
        onClose={() => setModal(null)}
        identities={identities}
        current={modal === "shared" ? c.identityId : undefined}
        count={modal === "shared" ? garments.filter((g) => g.identityId && g.managedBy !== "employee").length : sel.length}
        createHref={`/workspace/${id}/identities/new`}
        onAssign={(iid) => {
          if (modal === "shared" && iid) {
            setColIdentity(c.id, iid);
            toast({ title: "Shared destination updated", body: `Every company-managed garment in ${c.name} now opens ${identities.find((i) => i.id === iid)?.name}.` });
          } else {
            assign(sel, iid);
            toast({ title: `${sel.length} garments updated`, body: "Public pages changed instantly. Each keeps its own code and analytics." });
            setSel([]);
          }
        }}
      />
    </>
  );
}

function GarmentTable({ list, sel, setSel, allSel, identities, members }: { list: Garment[]; sel: string[]; setSel: (f: (s: string[]) => string[]) => void; allSel: boolean; identities: ReturnType<typeof useWorkspaceData>["identities"]; members: ReturnType<typeof useWorkspaceData>["members"] }) {
  const [assignFor, setAssignFor] = useState<Garment | null>(null);
  const [page, setPage] = useState(0);
  const per = 25;
  const rows = list.slice(page * per, page * per + per);
  return (
    <>
      <div className="overflow-x-auto border border-[#1c1c1c]">
        <table className="w-full min-w-[760px] text-left text-[13px]">
          <thead className="bg-[#0e0e0e] text-[10.5px] uppercase tracking-[0.14em] text-muted">
            <tr>
              <th className="w-10 px-3 py-3">
                <input type="checkbox" aria-label="Select all" checked={allSel} onChange={() => setSel((s) => (allSel ? s.filter((x) => !list.some((g) => g.id === x)) : Array.from(new Set([...s, ...list.map((g) => g.id)]))))} className="accent-[#B9A17A]" />
              </th>
              <th className="font-normal">Garment</th>
              <th className="font-normal">QR ID</th>
              <th className="font-normal">Identity</th>
              <th className="font-normal">Assigned to</th>
              <th className="font-normal">Status</th>
              <th className="text-right font-normal">Visits</th>
              <th className="px-3 text-right font-normal"> </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((g) => {
              const p = getProduct(g.productSlug)!;
              const ident = identities.find((i) => i.id === g.identityId);
              const m = members.find((x) => x.id === g.memberId);
              const on = sel.includes(g.id);
              return (
                <tr key={g.id} className={cn("border-t border-[#1a1a1a] transition-colors", on ? "bg-[#14120f]" : "hover:bg-[#0f0f0f]")}>
                  <td className="px-3 py-2.5"><input type="checkbox" aria-label={`Select ${g.serial}`} checked={on} onChange={() => setSel((s) => (on ? s.filter((x) => x !== g.id) : [...s, g.id]))} className="accent-[#B9A17A]" /></td>
                  <td>
                    <span className="flex items-center gap-2"><Swatch garment={p.garment} qr={p.qrColor} size={12} /> {p.short} · {g.size}</span>
                    <span className="block font-mono text-[10.5px] text-muted">{g.serial}</span>
                  </td>
                  <td><a href={`/s/${g.code}`} target="_blank" className="font-mono text-[12px] text-silver hover:text-ivory">/s/{g.code}</a></td>
                  <td className="text-silver">{ident ? ident.name : <span className="text-muted">—</span>}</td>
                  <td className="text-silver">{m ? <>{m.name}<span className="block text-[10.5px] text-muted">{g.managedBy === "employee" ? "Employee-managed" : "Company-controlled"}</span></> : <span className="text-muted">Unassigned</span>}</td>
                  <td><StatusBadge status={g.status} /></td>
                  <td className="tabular text-right">{num(g.visits)}</td>
                  <td className="px-3 text-right"><button onClick={() => setAssignFor(g)} className="text-[11px] uppercase tracking-[0.14em] text-silver hover:text-ivory">Assign</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {list.length > per && (
        <div className="mt-3 flex items-center justify-between text-[12px] text-silver">
          <span>{page * per + 1}–{Math.min(list.length, page * per + per)} of {list.length}</span>
          <div className="flex gap-2">
            <button disabled={page === 0} onClick={() => setPage(page - 1)} className="btn btn-ghost btn-sm">Previous</button>
            <button disabled={(page + 1) * per >= list.length} onClick={() => setPage(page + 1)} className="btn btn-ghost btn-sm">Next</button>
          </div>
        </div>
      )}
      {list.length === 0 && <p className="py-10 text-center text-[13px] text-muted">No garments match these filters.</p>}
      <MemberAssign g={assignFor} onClose={() => setAssignFor(null)} />
    </>
  );
}

function MemberAssign({ g, onClose }: { g: Garment | null; onClose: () => void }) {
  const id = useWsId();
  const { members } = useWorkspaceData(id);
  const assignMember = useStore((s) => s.assignMember);
  const release = useStore((s) => s.releaseToPersonal);
  const toast = useStore((s) => s.toast);
  const [memberId, setMemberId] = useState<string>("");
  const [mode, setMode] = useState<"company" | "employee" | "personal">("company");
  const [email, setEmail] = useState("");
  const p = g ? getProduct(g.productSlug)! : null;
  return (
    <Modal open={!!g} onClose={onClose} title="Assign garment">
      {g && p && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 border border-[#1f1f1f] p-3">
            <div className="w-12"><GarmentArt product={p} view="back" seed={g.code} className="w-full" /></div>
            <div className="text-[13px]"><p>{p.name} · {g.size}</p><p className="font-mono text-[11px] text-muted">{g.serial}</p></div>
          </div>
          <div>
            <label className="label" htmlFor="mem">Employee</label>
            <select id="mem" className="field-box [&>option]:bg-[#111]" value={memberId || g.memberId || ""} onChange={(e) => { setMemberId(e.target.value); const m = members.find((x) => x.id === e.target.value); if (m) setEmail(m.email); }}>
              <option value="">Unassigned</option>
              {members.map((m) => <option key={m.id} value={m.id}>{m.name} · {m.role}</option>)}
            </select>
          </div>
          <fieldset className="space-y-2">
            <legend className="label">Control</legend>
            {([
              ["company", "Company-controlled identity", "The garment follows the collection's shared destination."],
              ["employee", "Employee-managed identity", "The employee maintains their own professional page."],
              ["personal", "Transfer to personal ownership", "Leaves the workspace. The employee owns it outright."],
            ] as const).map(([k, t, d]) => (
              <label key={k} className={cn("flex cursor-pointer gap-3 border p-3 transition-colors", mode === k ? "border-ivory" : "border-[#252525]")}>
                <input type="radio" name="ctl" checked={mode === k} onChange={() => setMode(k)} className="mt-1 accent-[#B9A17A]" />
                <span><span className="block text-[14px]">{t}</span><span className="block text-[12px] text-muted">{d}</span></span>
              </label>
            ))}
          </fieldset>
          {mode === "personal" && (
            <div>
              <label className="label" htmlFor="pem">Employee email</label>
              <input id="pem" className="field-box" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@studionorth.co" />
            </div>
          )}
          <button
            className="btn btn-primary w-full"
            onClick={() => {
              const mid = memberId || g.memberId || null;
              if (mode === "personal") {
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return toast({ title: "Enter the employee's email", tone: "error" });
                release(g.id, email);
                toast({ title: "Transferred to personal ownership", body: `${email} now owns ${p.short}. Its public code is unchanged.` });
              } else {
                assignMember(g.id, mid, mode);
                toast({ title: mid ? "Garment assigned" : "Assignment cleared", body: mode === "employee" ? "Employee-managed identity." : "Company-controlled identity." });
              }
              setMemberId("");
              onClose();
            }}
          >
            Save assignment
          </button>
        </div>
      )}
    </Modal>
  );
}

/* ---------------- Products ---------------- */
export function WorkspaceProducts() {
  const id = useWsId();
  const { garments, identities, members, collections } = useWorkspaceData(id);
  const assign = useStore((s) => s.assignIdentity);
  const toast = useStore((s) => s.toast);
  const [sel, setSel] = useState<string[]>([]);
  const [col, setCol] = useState("all");
  const [st, setSt] = useState("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const list = garments.filter((g) => (col === "all" || g.collectionId === col) && (st === "all" || g.status === st) && (!q || g.serial.toLowerCase().includes(q.toLowerCase()) || g.code.toLowerCase().includes(q.toLowerCase())));
  const allSel = list.length > 0 && list.every((g) => sel.includes(g.id));
  return (
    <>
      <PageHead eyebrow="Products" title="Physical products." sub="Every garment keeps its own permanent code, serial number and analytics.">
        {sel.length > 0 && <button className="btn btn-primary btn-sm" onClick={() => setOpen(true)}>Assign identity to {sel.length}</button>}
      </PageHead>
      <Body>
        <div className="mb-4 flex flex-wrap gap-2">
          <input aria-label="Search serial or code" className="field-box w-full py-2 text-[12px] sm:w-56" placeholder="Search serial or QR ID" value={q} onChange={(e) => setQ(e.target.value)} />
          <select aria-label="Collection" value={col} onChange={(e) => setCol(e.target.value)} className="field-box w-auto py-2 text-[12px] [&>option]:bg-[#111]">
            <option value="all">All collections</option>
            {collections.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select aria-label="Status" value={st} onChange={(e) => setSt(e.target.value)} className="field-box w-auto py-2 text-[12px] [&>option]:bg-[#111]">
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="unconfigured">Unconfigured</option>
            <option value="paused">Paused</option>
          </select>
        </div>
        <GarmentTable list={list} sel={sel} setSel={setSel} allSel={allSel} identities={identities} members={members} />
      </Body>
      <AssignIdentity open={open} onClose={() => setOpen(false)} identities={identities} count={sel.length} createHref={`/workspace/${id}/identities/new`} onAssign={(iid) => { assign(sel, iid); toast({ title: `${sel.length} garments updated` }); setSel([]); }} />
    </>
  );
}

/* ---------------- Identities ---------------- */
export function WorkspaceIdentities() {
  const id = useWsId();
  const { garments, identities } = useWorkspaceData(id);
  return (
    <>
      <PageHead eyebrow="Digital identities" title="Company identities." sub="Edit a company identity and every connected garment updates instantly.">
        <Link href={`/workspace/${id}/identities/new`} className="btn btn-primary btn-sm"><Plus size={13} /> New identity</Link>
      </PageHead>
      <Body>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {identities.map((i) => {
            const n = garments.filter((g) => g.identityId === i.id).length;
            return (
              <Link key={i.id} href={`/workspace/${id}/identities/${i.id}`} className="flex gap-4 border border-[#1c1c1c] bg-ink p-5 transition-colors hover:border-[#333]">
                <div className="pointer-events-none h-[160px] w-[80px] shrink-0 overflow-hidden rounded-[12px] border border-[#2a2a2a]">
                  <div className="origin-top-left scale-[0.267]" style={{ width: 300 }}><PublicIdentity identity={i} preview animate={false} /></div>
                </div>
                <div className="min-w-0">
                  <p className="text-[15px]">{i.name}</p>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted">{TEMPLATES[i.template].label}</p>
                  <p className="mt-3 truncate text-[13px] text-silver">{i.primaryLabel}</p>
                  <p className="truncate font-mono text-[11px] text-muted">{domainOf(i.primaryUrl)}</p>
                  <p className="mt-3 text-[12px] text-champagne">{n} garments</p>
                </div>
              </Link>
            );
          })}
        </div>
      </Body>
    </>
  );
}

export function WorkspaceIdentityEditor({ identityId }: { identityId?: string }) {
  const id = useWsId();
  const { garments } = useWorkspaceData(id);
  return <IdentityEditor key={identityId ?? "new"} identityId={identityId} ownerType="workspace" ownerId={id} garments={garments} backHref={`/workspace/${id}/identities`} />;
}

/* ---------------- Members ---------------- */
export function WorkspaceMembers() {
  const id = useWsId();
  const { garments, members, identities } = useWorkspaceData(id);
  const toast = useStore((s) => s.toast);
  return (
    <>
      <PageHead eyebrow="Team members" title="Team." sub="Employees do not need accounts. Invite them only if they should manage their own profile." />
      <Body>
        <div className="overflow-x-auto border border-[#1c1c1c]">
          <table className="w-full min-w-[640px] text-left text-[13px]">
            <thead className="bg-[#0e0e0e] text-[10.5px] uppercase tracking-[0.14em] text-muted">
              <tr><th className="px-4 py-3 font-normal">Member</th><th className="font-normal">Role</th><th className="font-normal">Garments</th><th className="font-normal">Identity</th><th className="px-4 text-right font-normal">Profile access</th></tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const gs = garments.filter((g) => g.memberId === m.id);
                const own = identities.find((i) => i.id === m.identityId);
                return (
                  <tr key={m.id} className="border-t border-[#1a1a1a] hover:bg-[#0f0f0f]">
                    <td className="px-4 py-3"><span className="block">{m.name}</span><span className="block text-[11px] text-muted">{m.email}</span></td>
                    <td className="text-silver">{m.role}</td>
                    <td className="tabular">{gs.length}</td>
                    <td className="text-silver">{own ? `${own.name} · employee-managed` : gs.length ? "Company-controlled" : "—"}</td>
                    <td className="px-4 text-right">
                      {m.invited ? (
                        <StatusBadge status="ok" label="Invited" />
                      ) : (
                        <button
                          className="text-[11px] uppercase tracking-[0.14em] text-silver hover:text-ivory"
                          onClick={() => {
                            useStore.setState((s) => ({ members: s.members.map((x) => (x.id === m.id ? { ...x, invited: true } : x)) }));
                            toast({ title: `Invitation prepared for ${m.name}`, body: "Prototype: no email is sent." });
                          }}
                        >
                          Invite
                        </button>
                      )}
                    </td>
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

/* ---------------- Analytics ---------------- */
export function WorkspaceAnalytics() {
  const id = useWsId();
  const { garments, identities, collections } = useWorkspaceData(id);
  const rows = collections.map((c) => {
    const gs = garments.filter((g) => g.collectionId === c.id);
    return { label: c.name, sub: `${gs.length} garments`, value: gs.reduce((a, g) => a + g.visits, 0), secondary: gs.reduce((a, g) => a + g.clicks, 0) };
  });
  return (
    <>
      <AnalyticsView garments={garments.filter((g) => g.visits > 0)} identities={identities} title="Workspace engagement." eyebrow="Analytics · Studio North" />
      <Body className="-mt-8">
        <section className="panel p-5 md:p-6">
          <p className="eyebrow mb-5">By collection · all time</p>
          <BarList rows={rows} />
        </section>
      </Body>
    </>
  );
}

/* ---------------- Orders ---------------- */
export function WorkspaceOrders() {
  const id = useWsId();
  const { garments } = useWorkspaceData(id);
  const groups = [
    { number: "QRK-B-2041", date: "2026-06-12T09:00:00Z", orderId: "o_sn_1", note: "Summer Team Building and Engineering Team" },
    { number: "QRK-B-2187", date: "2026-11-10T09:00:00Z", orderId: "o_sn_2", note: "Tech Conference" },
  ];
  return (
    <>
      <PageHead eyebrow="Orders" title="Company orders." />
      <Body className="space-y-4">
        {groups.map((o) => {
          const gs = garments.filter((g) => g.orderId === o.orderId);
          const by = PRODUCTS.map((p) => ({ p, n: gs.filter((g) => g.productSlug === p.slug).length })).filter((x) => x.n);
          const sub = gs.length * 79;
          const disc = Math.round(sub * 0.12);
          return (
            <article key={o.number} className="border border-[#1c1c1c] bg-ink p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[14px]">{o.number}</p>
                  <p className="text-[12px] text-muted">{fmtDate(o.date)} · {o.note}</p>
                </div>
                <StatusBadge status="ok" label="Delivered" />
              </div>
              <div className="mt-5 flex flex-wrap gap-4">
                {by.map(({ p, n }) => (
                  <div key={p.slug} className="flex items-center gap-2 text-[13px]"><div className="w-9"><GarmentArt product={p} view="front" className="w-full" /></div>{p.short} <span className="tabular text-muted">×{n}</span></div>
                ))}
              </div>
              <p className="mt-5 text-[13px] text-silver">{gs.length} garments · {eur(sub)} less QROOK Circle 12% ({eur(disc)}) · <span className="text-ivory">{eur(sub - disc)}</span></p>
            </article>
          );
        })}
        <PrototypeNote>Company orders are illustrative. Large orders would be handled with a QROOK Teams advisor.</PrototypeNote>
      </Body>
    </>
  );
}

/* ---------------- Settings ---------------- */
export function WorkspaceSettings() {
  const id = useWsId();
  const ws = useStore((s) => s.workspaces.find((w) => w.id === id))!;
  const toast = useStore((s) => s.toast);
  const [name, setName] = useState(ws.name);
  const [tagline, setTagline] = useState(ws.tagline);
  return (
    <>
      <PageHead eyebrow="Settings" title="Workspace settings." />
      <Body className="max-w-2xl space-y-8">
        <div><label className="label" htmlFor="wn">Company name</label><input id="wn" className="field" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div><label className="label" htmlFor="wt">Tagline</label><input id="wt" className="field" value={tagline} onChange={(e) => setTagline(e.target.value)} /></div>
        <div className="grid gap-6 sm:grid-cols-2">
          <div><p className="label">Plan</p><p className="py-3 text-[15px] text-silver">{ws.plan}</p></div>
          <div><p className="label">Country</p><p className="py-3 text-[15px] text-silver">{ws.country}</p></div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => { useStore.setState((s) => ({ workspaces: s.workspaces.map((w) => (w.id === id ? { ...w, name, tagline } : w)) })); toast({ title: "Workspace saved" }); }}>Save</button>
        <PrototypeNote>Administrators, billing and SSO would be configured here in production.</PrototypeNote>
      </Body>
    </>
  );
}

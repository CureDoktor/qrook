"use client";

import { useShallow } from "zustand/react/shallow";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import { ChevronDown, LogOut, MoreHorizontal, X, Store, type LucideIcon } from "lucide-react";
import { Lockup, QSymbol } from "@/components/brand/Symbol";
import { useStore, useUser } from "@/lib/store";
import { BagButton } from "@/components/layout/Header";
import { cn } from "@/lib/utils";
import { DUR, EASE_DRAWER, EASE_OUT, shouldDismiss } from "@/components/ui/motion";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  primary?: boolean;
}

export function WorkspaceSwitcher({ current }: { current: "personal" | string }) {
  const user = useUser();
  const workspaces = useStore(useShallow((s) => s.workspaces.filter((w) => user?.workspaceIds.includes(w.id))));
  const switchWs = useStore((s) => s.switchWorkspace);
  const router = useRouter();
  const [open, setOpen] = useState(false);
  if (!user) return null;
  const label = current === "personal" ? "Personal" : workspaces.find((w) => w.id === current)?.name ?? "Workspace";
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between gap-2 border border-[#242424] px-3 py-2.5 text-left transition-colors hover:border-[#3a3a3a]">
        <span className="min-w-0">
          <span className="block text-[9.5px] uppercase tracking-[0.2em] text-muted">Workspace</span>
          <span className="block truncate text-[13px]">{label}</span>
        </span>
        <ChevronDown size={14} className={cn("shrink-0 text-silver transition-transform duration-200", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT } }}
            exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.12 } }}
            style={{ transformOrigin: "top center" }}
            className="absolute inset-x-0 top-full z-30 mt-1 border border-[#2a2a2a] bg-[#121212] p-1 shadow-[0_20px_50px_rgba(0,0,0,.5)]"
          >
            <button onClick={() => { switchWs(null); setOpen(false); router.push("/account"); }} className={cn("block w-full px-3 py-2 text-left text-[13px] hover:bg-[#1b1b1b]", current === "personal" && "text-champagne")}>
              Personal · {user.name}
            </button>
            {workspaces.map((w) => (
              <button key={w.id} onClick={() => { switchWs(w.id); setOpen(false); router.push(`/workspace/${w.id}`); }} className={cn("block w-full px-3 py-2 text-left text-[13px] hover:bg-[#1b1b1b]", current === w.id && "text-champagne")}>
                {w.name} <span className="text-muted">· Company</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function DashboardShell({ title, nav, children, current, variant = "personal" }: { title: string; nav: NavItem[]; children: React.ReactNode; current: "personal" | string; variant?: "personal" | "company" | "admin" }) {
  const pathname = usePathname();
  const user = useUser();
  const logout = useStore((s) => s.logout);
  const router = useRouter();
  const [more, setMore] = useState(false);
  const sheetDrag = useDragControls();
  const isActive = (n: NavItem) => (n.exact ? pathname === n.href : pathname === n.href || pathname.startsWith(n.href + "/"));
  const primary = nav.filter((n) => n.primary).slice(0, 4);

  return (
    <div className="min-h-dvh bg-obsidian lg:grid lg:grid-cols-[260px_1fr]">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-[#191919] bg-[#0b0b0b] lg:flex">
        <div className="flex h-[72px] items-center px-6">
          <Link href="/" aria-label="QROOK home"><Lockup size={18} /></Link>
        </div>
        <div className="px-4">
          {variant === "admin" ? (
            <div className="border border-champagne/40 px-3 py-2.5">
              <p className="text-[9.5px] uppercase tracking-[0.2em] text-champagne">Internal · Prototype</p>
              <p className="text-[13px]">QROOK Operations</p>
            </div>
          ) : (
            <WorkspaceSwitcher current={current} />
          )}
        </div>
        <p className="eyebrow mt-8 px-6">{title}</p>
        <nav className="mt-3 flex-1 space-y-0.5 overflow-y-auto px-3" aria-label={title}>
          {nav.map((n) => {
            const a = isActive(n);
            return (
              <Link key={n.href} href={n.href} aria-current={a ? "page" : undefined} className={cn("relative flex items-center gap-3 px-3 py-2.5 text-[13px] transition-colors duration-150", a ? "text-ivory" : "text-silver hover:text-ivory")}>
                {a && <motion.span layoutId={`nav-${variant}`} className="absolute inset-0 bg-[#161616]" transition={{ duration: 0.2, ease: EASE_OUT }} />}
                {a && <motion.span layoutId={`navbar-${variant}`} className="absolute left-0 top-2 bottom-2 w-px bg-champagne" transition={{ duration: 0.2, ease: EASE_OUT }} />}
                <n.icon size={15} strokeWidth={1.4} className="relative" />
                <span className="relative">{n.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-[#191919] p-4">
          {user && (
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-[13px]">{user.name}</p>
                <p className="truncate text-[11px] text-muted">{user.email}</p>
              </div>
              <button aria-label="Sign out" onClick={() => { logout(); router.push("/"); }} className="p-2 text-silver hover:text-ivory"><LogOut size={15} strokeWidth={1.4} /></button>
            </div>
          )}
          <Link href="/" className="mt-3 flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted hover:text-ivory"><Store size={13} /> Back to store</Link>
        </div>
      </aside>

      {/* mobile header */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-[#191919] bg-obsidian/95 px-4 backdrop-blur lg:hidden">
        <Link href="/" aria-label="QROOK home" className="flex items-center gap-2"><QSymbol size={16} /><span className="text-[11px] uppercase tracking-[0.3em]">{variant === "admin" ? "Operations" : variant === "company" ? "Teams" : "My QROOK"}</span></Link>
        <div className="flex items-center gap-1">
          {variant !== "admin" && <BagButton />}
        </div>
      </header>

      <main className="min-w-0 pb-28 lg:pb-0">{children}</main>

      {/* mobile bottom tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#1f1f1f] bg-[#0b0b0b]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label={`${title} mobile`}>
        {primary.map((n) => {
          const a = isActive(n);
          return (
            <Link key={n.href} href={n.href} className={cn("flex flex-col items-center gap-1 py-2.5 text-[9.5px] uppercase tracking-[0.12em] transition-colors", a ? "text-ivory" : "text-muted")}>
              <n.icon size={17} strokeWidth={1.4} />
              <span className="max-w-full truncate px-1">{n.label}</span>
            </Link>
          );
        })}
        <button onClick={() => setMore(true)} className="flex flex-col items-center gap-1 py-2.5 text-[9.5px] uppercase tracking-[0.12em] text-muted">
          <MoreHorizontal size={17} strokeWidth={1.4} />
          More
        </button>
      </nav>
      <AnimatePresence>
        {more && (
          <div className="fixed inset-0 z-[60] lg:hidden">
            <motion.div className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMore(false)} />
            <motion.div
              role="dialog"
              aria-label="More"
              initial={{ y: "100%" }}
              animate={{ y: 0, transition: { duration: DUR.drawer, ease: EASE_DRAWER } }}
              exit={{ y: "100%", transition: { duration: 0.3, ease: EASE_DRAWER } }}
              drag="y"
              dragControls={sheetDrag}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0.04, bottom: 1 }}
              onDragEnd={(_, info) => { if (shouldDismiss(info.offset.y, info.velocity.y, 480)) setMore(false); }}
              className="absolute inset-x-0 bottom-0 max-h-[85dvh] overflow-y-auto border-t border-[#262626] bg-[#0f0f0f] p-5 pb-[calc(20px+env(safe-area-inset-bottom))]"
            >
              <div onPointerDown={(e) => sheetDrag.start(e)} className="-mx-5 -mt-5 mb-1 cursor-grab touch-none px-5 pb-4 pt-5 active:cursor-grabbing" aria-hidden>
                <div className="mx-auto h-1 w-10 rounded-full bg-[#333]" />
              </div>
              <div className="mb-4 flex items-center justify-between">
                <p className="eyebrow">{title}</p>
                <button aria-label="Close" onClick={() => setMore(false)} className="p-1 text-silver"><X size={16} /></button>
              </div>
              {variant !== "admin" && <div className="mb-4"><WorkspaceSwitcher current={current} /></div>}
              <div className="grid grid-cols-2 gap-1">
                {nav.map((n) => (
                  <Link key={n.href} href={n.href} onClick={() => setMore(false)} className={cn("flex items-center gap-3 border px-3 py-3 text-[13px]", isActive(n) ? "border-[#3a3a3a] text-ivory" : "border-[#1f1f1f] text-silver")}>
                    <n.icon size={15} strokeWidth={1.4} /> {n.label}
                  </Link>
                ))}
              </div>
              {user && (
                <button onClick={() => { logout(); setMore(false); router.push("/"); }} className="mt-5 flex w-full items-center justify-center gap-2 py-3 text-[11px] uppercase tracking-[0.2em] text-silver">
                  <LogOut size={13} /> Sign out
                </button>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function PageHead({ eyebrow, title, children, sub }: { eyebrow?: string; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col justify-between gap-5 border-b border-[#191919] px-5 pb-7 pt-8 md:flex-row md:items-end md:px-10 md:pt-12">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="display mt-3 text-4xl md:text-5xl">{title}</h1>
        {sub && <p className="mt-2 max-w-xl text-[14px] text-silver">{sub}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Body({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("px-5 py-8 md:px-10 md:py-10", className)}>{children}</div>;
}

export function AuthGate({ children, next }: { children: React.ReactNode; next: string }) {
  const hydrated = useStore((s) => s.hydrated);
  const user = useUser();
  const loginDemo = useStore((s) => s.loginDemo);
  if (!hydrated)
    return (
      <div className="grid min-h-dvh place-items-center">
        <QSymbol size={22} className="animate-pulse" />
      </div>
    );
  if (!user)
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
        <QSymbol size={30} />
        <h1 className="display mt-8 text-5xl">Sign in to My QROOK.</h1>
        <p className="mt-3 max-w-sm text-[14px] text-silver">Your garments, identities and analytics live here.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={`/login?next=${encodeURIComponent(next)}`} className="btn btn-primary">Sign in</Link>
          <button onClick={loginDemo} className="btn btn-ghost">Use demo account</button>
        </div>
      </div>
    );
  return <>{children}</>;
}

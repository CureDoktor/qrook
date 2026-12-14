"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useDirection } from "@/components/ui/useDirection";
import { ShoppingBag, User, Menu, X } from "lucide-react";
import { Lockup, QSymbol } from "@/components/brand/Symbol";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { EASE_DRAWER, EASE_OUT } from "@/components/ui/motion";

const LEFT = [
  { href: "/shop/men", label: "Men" },
  { href: "/shop/women", label: "Women" },
  { href: "/collections/original", label: "Collections" },
];
const RIGHT = [
  { href: "/about", label: "Our Story" },
  { href: "/teams", label: "Teams" },
];

export function BagButton({ className }: { className?: string }) {
  const count = useStore((s) => s.bag.reduce((a, b) => a + b.qty, 0));
  const hydrated = useStore((s) => s.hydrated);
  const setOpen = useStore((s) => s.setBagOpen);
  // Numbers roll up when the bag grows and down when it shrinks; the icon nudges once on add.
  const { dir, grew } = useDirection(count);
  const bump = hydrated && grew;
  return (
    <button onClick={() => setOpen(true)} aria-label={`Shopping bag, ${hydrated ? count : 0} items`} className={cn("relative flex items-center gap-2 p-2", className)}>
      <motion.span key={hydrated ? count : 0} className="flex" animate={bump ? { scale: [1, 1.14, 1] } : { scale: 1 }} transition={{ duration: 0.32, ease: EASE_OUT }}>
        <ShoppingBag size={17} strokeWidth={1.4} />
      </motion.span>
      <AnimatePresence initial={false} mode="popLayout" custom={dir}>
        {hydrated && count > 0 && (
          <motion.span
            key={count}
            custom={dir}
            variants={{
              enter: (d: number) => ({ opacity: 0, y: 7 * d, filter: "blur(2px)" }),
              center: { opacity: 1, y: 0, filter: "blur(0px)" },
              exit: (d: number) => ({ opacity: 0, y: -7 * d, filter: "blur(2px)" }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.2, ease: EASE_OUT }}
            className="tabular text-[11px]"
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

export function Header() {
  const pathname = usePathname();
  const overHero = pathname === "/" || pathname === "/teams" || pathname === "/gifts";
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const user = useStore((s) => (s.session.userId ? s.users.find((u) => u.id === s.session.userId) : null));

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setMenu(false), [pathname]);

  const solid = !overHero || scrolled || menu;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-500 ease-[var(--ease-out)]",
          solid ? "border-b border-[#1d1d1d] bg-obsidian/95 backdrop-blur-sm" : "border-b border-transparent bg-transparent"
        )}
      >
        <div className="wrap grid h-16 grid-cols-[1fr_auto_1fr] items-center md:h-[72px]">
          <nav aria-label="Primary" className="flex items-center gap-7">
            <button className="-ml-2 p-2 md:hidden" aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
              {menu ? <X size={18} strokeWidth={1.4} /> : <Menu size={18} strokeWidth={1.4} />}
            </button>
            {LEFT.map((l) => (
              <Link key={l.href} href={l.href} className={cn("link-underline hidden text-[11px] uppercase tracking-[0.22em] md:inline", pathname.startsWith(l.href) ? "text-ivory" : "text-ivory/80")}>
                {l.label}
              </Link>
            ))}
          </nav>
          <Link href="/" aria-label="QROOK home" className="flex items-center justify-center">
            <span className="hidden sm:inline-flex"><Lockup size={20} /></span>
            <span className="inline-flex items-center gap-2.5 sm:hidden">
              <QSymbol size={18} />
              <span className="text-[12px] font-medium uppercase tracking-[0.4em]">QROOK</span>
            </span>
          </Link>
          <div className="flex items-center justify-end gap-5 md:gap-7">
            {RIGHT.map((l) => (
              <Link key={l.href} href={l.href} className={cn("link-underline hidden text-[11px] uppercase tracking-[0.22em] md:inline", pathname.startsWith(l.href) ? "text-ivory" : "text-ivory/80")}>
                {l.label}
              </Link>
            ))}
            <Link href={user ? "/account" : "/login"} aria-label={user ? "My QROOK" : "Sign in"} className="p-2">
              <User size={17} strokeWidth={1.4} />
            </Link>
            <BagButton className="-mr-2" />
          </div>
        </div>
      </header>
      <AnimatePresence>
        {menu && (
          <motion.div
            className="fixed inset-0 top-16 z-40 flex flex-col bg-obsidian md:hidden"
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)", transition: { duration: 0.42, ease: EASE_DRAWER } }}
            exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)", transition: { duration: 0.24, ease: EASE_DRAWER } }}
          >
            <nav className="wrap flex flex-1 flex-col gap-1 pt-10" aria-label="Mobile">
              {[...LEFT, { href: "/shop", label: "Shop all" }, { href: "/gifts", label: "Gifts" }, ...RIGHT, { href: "/how-it-works", label: "How it works" }].map((l, i) => (
                <div key={l.href}>
                  <Link href={l.href} className="display block py-2 text-[34px]">
                    {l.label}
                  </Link>
                </div>
              ))}
            </nav>
            <div className="wrap flex items-center justify-between border-t border-line py-6 text-[11px] uppercase tracking-[0.2em] text-silver">
              <Link href={user ? "/account" : "/login"}>{user ? "My QROOK" : "Sign in"}</Link>
              <Link href="/activate">Activate a QROOK</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

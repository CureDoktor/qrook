"use client";

import { ArrowUpRight, Flag } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import type { Identity, IdentityDraft } from "@/lib/types";
import { THEMES } from "@/lib/catalog";
import { cn, detectDestination, domainOf, initials } from "@/lib/utils";
import { QSymbol } from "@/components/brand/Symbol";
import { EASE_OUT, waveDelay } from "@/components/ui/motion";

export type IdentityLike = Pick<Identity, "displayName" | "bio" | "avatar" | "primaryUrl" | "primaryLabel" | "theme" | "accent" | "template"> & {
  links?: Identity["links"];
};

export const draftAsIdentity = (d: IdentityDraft): IdentityLike => ({ ...d, links: [] });

function readable(hex: string) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16),
    g = parseInt(h.slice(2, 4), 16),
    b = parseInt(h.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? "#0b0b0b" : "#F5F3EF";
}

export function PublicIdentity({
  identity,
  preview,
  onPrimary,
  onReport,
  productLabel,
  animate = true,
}: {
  identity: IdentityLike;
  preview?: boolean;
  onPrimary?: () => void;
  onReport?: () => void;
  productLabel?: string;
  animate?: boolean;
}) {
  const t = THEMES[identity.theme];
  const accent = identity.accent;
  // keep the accent visible against the theme: on light themes avoid near-white accents
  const btnBg = !t.dark && readable(accent) === "#0b0b0b" ? t.text : accent;
  const btnFg = readable(btnBg);
  const dest = detectDestination(identity.primaryUrl);
  const label = identity.primaryLabel || dest.label;
  const domain = identity.primaryUrl ? domainOf(identity.primaryUrl) : "add a destination";
  const minimal = identity.template === "minimal";
  const name = identity.displayName || (minimal ? "" : "Your name");
  const item = (i: number) =>
    animate
      ? { initial: { opacity: 0, y: 10, filter: "blur(4px)" }, animate: { opacity: 1, y: 0, filter: "blur(0px)" }, transition: { duration: 0.5, ease: EASE_OUT, delay: 0.05 + waveDelay(i, 0.07) } }
      : {};
  const A = preview ? "span" : "a";
  const linkProps = (url: string) =>
    preview ? {} : url.startsWith("/") ? { href: url } : { href: url, target: "_blank", rel: "noopener noreferrer nofollow" };

  return (
    <div className="flex min-h-full flex-col transition-colors duration-500" style={{ background: t.bg, color: t.text }}>
      <div className="flex items-center justify-center gap-2 pt-11 pb-2 opacity-80">
        <QSymbol size={12} color={t.text} />
        <span className="text-[9px] font-medium uppercase tracking-[0.42em]">QROOK</span>
      </div>
      <div className={cn("flex flex-1 flex-col px-6", minimal ? "justify-center pb-10" : "pt-10")}>
        {minimal ? (
          <motion.div {...item(0)} className="text-center">
            <p className="text-[9.5px] uppercase tracking-[0.3em]" style={{ color: t.sub }}>
              You are visiting
            </p>
            <p className="display mt-4 text-[34px] leading-none">{name || dest.name}</p>
            <p className="mt-3 font-mono text-[12px]" style={{ color: t.sub }}>
              {domain}
            </p>
          </motion.div>
        ) : (
          <>
            <motion.div {...item(0)} className="flex justify-center">
              <div className="relative grid h-[88px] w-[88px] place-items-center overflow-hidden rounded-full" style={{ background: t.surface, boxShadow: `0 0 0 1px ${t.line}, 0 0 0 5px ${t.bg}, 0 0 0 6px ${accent}55` }}>
                {identity.avatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={identity.avatar} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="display text-[30px]" style={{ color: accent === "#F5F3EF" && !t.dark ? t.text : accent }}>
                    {initials(name) || "Q"}
                  </span>
                )}
              </div>
            </motion.div>
            {identity.template === "business" && (
              <motion.p {...item(1)} className="mt-6 text-center text-[9.5px] uppercase tracking-[0.3em]" style={{ color: t.sub }}>
                Company
              </motion.p>
            )}
            <motion.h1 {...item(1)} className={cn("display text-center leading-[1.02]", identity.template === "business" ? "mt-2" : "mt-6", identity.template === "creator" ? "text-[44px]" : "text-[38px]")}>
              {name}
            </motion.h1>
            {identity.bio && (
              <motion.p {...item(2)} className="mx-auto mt-3 max-w-[290px] text-center text-[14px] leading-relaxed" style={{ color: t.sub }}>
                {identity.bio}
              </motion.p>
            )}
          </>
        )}

        <motion.div {...item(3)} className={cn("mx-auto w-full max-w-[340px]", minimal ? "mt-10" : "mt-9")}>
          <A
            {...linkProps(identity.primaryUrl)}
            onClick={onPrimary}
            className="group flex h-[54px] w-full items-center justify-between px-5 text-[12px] font-medium uppercase tracking-[0.16em] transition-transform duration-150 active:scale-[0.98]"
            style={{ background: btnBg, color: btnFg }}
          >
            <span>{minimal ? "Visit website" : label}</span>
            <ArrowUpRight size={16} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </A>
          <p className="mt-2 text-center font-mono text-[10.5px]" style={{ color: t.sub }}>
            Opens {domain}
          </p>
        </motion.div>

        {!minimal && identity.links && identity.links.length > 0 && (
          <motion.ul {...item(4)} className="mx-auto mt-6 w-full max-w-[340px] space-y-2">
            {identity.links.map((l) => (
              <li key={l.id}>
                <A {...linkProps(l.url)} className="flex h-[50px] items-center justify-between border px-5 text-[13px] transition-colors" style={{ borderColor: t.line }}>
                  <span>{l.label}</span>
                  <span className="font-mono text-[10px]" style={{ color: t.sub }}>
                    {l.url.startsWith("/") ? "qrook.com" : domainOf(l.url)}
                  </span>
                </A>
              </li>
            ))}
          </motion.ul>
        )}
      </div>
      <div className="mt-auto px-6 pb-7 pt-10 text-center">
        {productLabel && (
          <p className="mb-4 font-mono text-[9.5px] uppercase tracking-[0.18em]" style={{ color: t.sub }}>
            {productLabel}
          </p>
        )}
        <div className="flex items-center justify-center gap-5 text-[10px] uppercase tracking-[0.2em]" style={{ color: t.sub }}>
          {preview ? (
            <span>Discover QROOK</span>
          ) : (
            <Link href="/" className="hover:underline">
              Discover QROOK
            </Link>
          )}
          <span aria-hidden>·</span>
          <button onClick={onReport} disabled={preview} className="inline-flex items-center gap-1.5 uppercase hover:underline disabled:cursor-default">
            <Flag size={10} /> Report
          </button>
        </div>
      </div>
    </div>
  );
}

export function PhoneFrame({ children, className, scale = 1 }: { children: React.ReactNode; className?: string; scale?: number }) {
  return (
    <div className={cn("relative mx-auto", className)} style={{ width: 300 * scale, height: 620 * scale }}>
      <div className="absolute inset-0 rounded-[46px] bg-[#1a1a1a] p-[9px] shadow-[0_40px_100px_rgba(0,0,0,.55),inset_0_0_0_1px_#2c2c2c]" style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: 300, height: 620 }}>
        <div className="relative h-full w-full overflow-hidden rounded-[38px] bg-black">
          <div className="absolute left-1/2 top-2.5 z-10 h-[22px] w-[86px] -translate-x-1/2 rounded-full bg-black" />
          <div className="no-scrollbar h-full overflow-y-auto">{children}</div>
        </div>
      </div>
    </div>
  );
}

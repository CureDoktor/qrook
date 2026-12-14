"use client";

import { motion, useInView } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import type { GarmentStatus, Size } from "@/lib/types";
import { SIZES } from "@/lib/types";
import { DUR, EASE_OUT, waveDelay } from "./motion";
import { QSymbol } from "@/components/brand/Symbol";

export function Reveal({ children, className, delay = 0, y = 18, as = "div" }: { children: React.ReactNode; className?: string; delay?: number; y?: number; as?: "div" | "section" | "li" }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const M = motion[as] as typeof motion.div;
  return (
    <M
      ref={ref}
      className={className}
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
      transition={{ duration: 0.9, ease: EASE_OUT, delay }}
    >
      {children}
    </M>
  );
}

/** Line-by-line editorial headline reveal (masked). */
export function RevealText({ lines, className, delay = 0 }: { lines: string[]; className?: string; delay?: number }) {
  return (
    <span className={cn("block", className)}>
      {lines.map((l, i) => (
        <span key={i} className="block overflow-hidden pb-[0.08em]">
          <motion.span
            className="block"
            initial={{ y: "105%" }}
            animate={{ y: 0 }}
            transition={{ duration: 1.1, ease: EASE_OUT, delay: delay + waveDelay(i, 0.1) }}
          >
            {l}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

export function SizeSelector({ value, onChange, stock, compact }: { value: Size | null; onChange: (s: Size) => void; stock?: Record<Size, number>; compact?: boolean }) {
  return (
    <div role="radiogroup" aria-label="Size" className={cn("grid grid-cols-6", compact ? "gap-1" : "gap-1.5")}>
      {SIZES.map((s) => {
        const out = stock ? stock[s] === 0 : false;
        const active = value === s;
        return (
          <button
            key={s}
            role="radio"
            aria-checked={active}
            disabled={out}
            onClick={() => onChange(s)}
            className={cn(
              "relative border text-[12px] tracking-wider transition-[border-color,background-color,color,transform] duration-200 ease-[var(--ease-out)] active:scale-[0.97]",
              compact ? "h-9" : "h-12",
              active ? "border-ivory bg-ivory text-obsidian" : "border-[#2e2e2e] text-ivory hover:border-[#666]",
              out && "text-[#555] line-through hover:border-[#2e2e2e]"
            )}
          >
            {s}
          </button>
        );
      })}
    </div>
  );
}

export function QuantitySelector({ value, onChange, min = 1, max = 10, small }: { value: number; onChange: (n: number) => void; min?: number; max?: number; small?: boolean }) {
  return (
    <div className={cn("inline-flex items-center border border-[#2e2e2e]", small ? "h-9" : "h-12")}>
      <button aria-label="Decrease quantity" disabled={value <= min} onClick={() => onChange(value - 1)} className={cn("grid h-full place-items-center text-silver transition-colors hover:text-ivory disabled:opacity-30", small ? "w-8" : "w-11")}>
        <Minus size={13} />
      </button>
      <span className={cn("tabular text-center text-sm", small ? "w-6" : "w-8")} aria-live="polite">
        {value}
      </span>
      <button aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)} className={cn("grid h-full place-items-center text-silver transition-colors hover:text-ivory disabled:opacity-30", small ? "w-8" : "w-11")}>
        <Plus size={13} />
      </button>
    </div>
  );
}

export function Swatch({ garment, qr, size = 14, ring }: { garment: "black" | "white"; qr: string; size?: number; ring?: boolean }) {
  return (
    <span
      className={cn("relative inline-block shrink-0 rounded-full", ring && "outline outline-1 outline-offset-2 outline-ivory")}
      style={{ width: size, height: size, background: garment === "black" ? "#111" : "#EFEDE8", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.18)" }}
    >
      <span className="absolute rounded-full" style={{ inset: size * 0.28, background: qr }} />
    </span>
  );
}

const STATUS: Record<GarmentStatus, { label: string; color: string }> = {
  active: { label: "Active", color: "#8FAE8B" },
  unconfigured: { label: "Unconfigured", color: "#A1A1A1" },
  paused: { label: "Paused", color: "#C9A35A" },
  pending: { label: "Pending activation", color: "#B9A17A" },
  transferred: { label: "Transferred", color: "#707070" },
};

export function StatusBadge({ status, label }: { status: GarmentStatus | "ok" | "warn" | "bad" | "neutral"; label?: string }) {
  const s =
    status in STATUS
      ? STATUS[status as GarmentStatus]
      : { label: label ?? "", color: status === "ok" ? "#8FAE8B" : status === "warn" ? "#C9A35A" : status === "bad" ? "#C0564B" : "#A1A1A1" };
  return (
    <span className="inline-flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.16em]" style={{ color: s.color }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.color }} />
      {label ?? s.label}
    </span>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-[#2a2a2a] px-6 py-20 text-center">
      <QSymbol size={28} color="#3a3a3a" />
      <h3 className="display mt-6 text-2xl">{title}</h3>
      {body && <p className="mt-2 max-w-sm text-sm text-silver">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Spinner({ size = 14 }: { size?: number }) {
  return (
    <motion.span
      aria-hidden
      className="inline-block"
      animate={{ rotate: 360 }}
      transition={{ duration: 0.8, ease: "linear", repeat: Infinity }}
      style={{ width: size, height: size }}
    >
      <QSymbol size={size} />
    </motion.span>
  );
}

export function Field({ label, error, children, hint, id }: { label: string; error?: string; children: React.ReactNode; hint?: string; id?: string }) {
  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      {children}
      {error ? <p className="mt-1.5 text-[12px] text-bad" role="alert">{error}</p> : hint ? <p className="mt-1.5 text-[12px] text-muted">{hint}</p> : null}
    </div>
  );
}

export function Segmented<T extends string>({ value, onChange, options, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; className?: string }) {
  return (
    <div role="tablist" className={cn("inline-flex border border-[#2a2a2a] p-0.5", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "relative px-3.5 py-2 text-[10.5px] uppercase tracking-[0.18em] transition-colors duration-200",
            value === o.value ? "text-obsidian" : "text-silver hover:text-ivory"
          )}
        >
          {value === o.value && <motion.span layoutId={`seg-${options.map((x) => x.value).join("")}`} className="absolute inset-0 bg-ivory" transition={{ duration: DUR.indicator, ease: EASE_OUT }} />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export function PrototypeNote({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("flex items-start gap-2 border-l border-champagne/60 pl-3 text-[11.5px] leading-relaxed text-silver", className)}>
      <span className="shrink-0 text-[9.5px] uppercase tracking-[0.2em] text-champagne">Prototype</span>
      <span>{children}</span>
    </p>
  );
}

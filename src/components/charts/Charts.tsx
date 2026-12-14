"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Line, ComposedChart } from "recharts";
import type { Point } from "@/lib/analytics";
import { num } from "@/lib/utils";

const C_VISITS = "#E8E4DC";
const C_CLICKS = "#B9A17A";

function Tip({ active, payload, label }: { active?: boolean; payload?: { dataKey: string; value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  const v = payload.find((p) => p.dataKey === "visits")?.value ?? 0;
  const c = payload.find((p) => p.dataKey === "clicks")?.value ?? 0;
  return (
    <div className="border border-[#2a2a2a] bg-[#111] px-3 py-2 text-[12px] shadow-[0_10px_30px_rgba(0,0,0,.5)]">
      <p className="mb-1 text-muted">{label}</p>
      <p className="flex items-center gap-2"><span className="h-[2px] w-3" style={{ background: C_VISITS }} /> Valid visits <span className="tabular ml-auto pl-4 text-ivory">{num(v)}</span></p>
      <p className="flex items-center gap-2"><span className="h-[2px] w-3 border-t border-dashed" style={{ borderColor: C_CLICKS }} /> Link clicks <span className="tabular ml-auto pl-4 text-ivory">{num(c)}</span></p>
    </div>
  );
}

export function ActivityChart({ data, height = 260 }: { data: Point[]; height?: number }) {
  const weekly = data.length > 45;
  const rows = weekly
    ? data.reduce<Point[]>((acc, p, i) => {
        if (i % 7 === 0) acc.push({ ...p, label: `w/c ${p.label}` });
        else {
          const last = acc[acc.length - 1];
          last.visits += p.visits;
          last.clicks += p.clicks;
        }
        return acc;
      }, [])
    : data;
  return (
    <div>
      <div className="mb-3 flex items-center gap-5 text-[11px] text-silver" aria-hidden>
        <span className="flex items-center gap-2"><span className="h-[2px] w-4" style={{ background: C_VISITS }} /> Valid visits</span>
        <span className="flex items-center gap-2"><span className="w-4 border-t-2 border-dashed" style={{ borderColor: C_CLICKS }} /> Link clicks</span>
        <span className="ml-auto text-muted">{weekly ? "Weekly totals" : "Daily"}</span>
      </div>
      <div style={{ height }} role="img" aria-label={`Activity chart: ${num(data.reduce((a, p) => a + p.visits, 0))} valid visits and ${num(data.reduce((a, p) => a + p.clicks, 0))} link clicks`}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={rows} margin={{ top: 6, right: 4, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id="gv" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={C_VISITS} stopOpacity={0.18} />
                <stop offset="1" stopColor={C_VISITS} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#1e1e1e" vertical={false} />
            <XAxis dataKey="label" tick={{ fill: "#707070", fontSize: 10 }} tickLine={false} axisLine={{ stroke: "#262626" }} interval="preserveStartEnd" minTickGap={28} />
            <YAxis tick={{ fill: "#707070", fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} width={44} />
            <Tooltip content={<Tip />} cursor={{ stroke: "#444", strokeWidth: 1 }} />
            <Area type="monotone" dataKey="visits" stroke={C_VISITS} strokeWidth={2} fill="url(#gv)" activeDot={{ r: 4, stroke: "#090909", strokeWidth: 2 }} isAnimationActive animationDuration={600} />
            <Line type="monotone" dataKey="clicks" stroke={C_CLICKS} strokeWidth={2} strokeDasharray="4 3" dot={false} activeDot={{ r: 4, stroke: "#090909", strokeWidth: 2 }} isAnimationActive animationDuration={600} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function Sparkline({ data, height = 36 }: { data: Point[]; height?: number }) {
  return (
    <div style={{ height }} aria-hidden>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
          <Area type="monotone" dataKey="visits" stroke="#B9A17A" strokeWidth={1.5} fill="#B9A17A" fillOpacity={0.08} isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Horizontal bar list: performance by garment / identity. Text in ink, bar carries magnitude. */
export function BarList({ rows, unit = "visits" }: { rows: { label: string; sub?: string; value: number; secondary?: number; href?: string }[]; unit?: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.label + (r.sub ?? "")} className="group">
          <div className="flex items-baseline justify-between gap-3 text-[13px]">
            <span className="truncate">{r.label}{r.sub && <span className="text-muted"> · {r.sub}</span>}</span>
            <span className="tabular shrink-0 text-silver">
              {num(r.value)} {unit}
              {r.secondary !== undefined && <span className="text-muted"> · {num(r.secondary)} clicks</span>}
            </span>
          </div>
          <div className="mt-1.5 h-[6px] bg-[#1a1a1a]" title={`${r.label}: ${num(r.value)} ${unit}`}>
            <div className="h-full rounded-r-[3px] bg-[#E8E4DC] transition-[width] duration-700 ease-[var(--ease-out)] group-hover:bg-champagne" style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Stat({ label, value, sub, hint }: { label: string; value: string; sub?: string; hint?: string }) {
  return (
    <div className="bg-ink p-5" title={hint}>
      <p className="text-[10.5px] uppercase tracking-[0.18em] text-silver">{label}</p>
      <p className="tabular display mt-3 text-[40px] leading-none">{value}</p>
      {sub && <p className="mt-2 text-[12px] text-muted">{sub}</p>}
    </div>
  );
}

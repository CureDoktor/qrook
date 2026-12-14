import { hashString, mulberry32 } from "./utils";

export const DEMO_TODAY = Date.UTC(2026, 11, 14);
export type Range = "7d" | "30d" | "90d" | "all";
export const RANGES: { key: Range; label: string; days: number }[] = [
  { key: "7d", label: "Last 7 days", days: 7 },
  { key: "30d", label: "Last 30 days", days: 30 },
  { key: "90d", label: "Last 90 days", days: 90 },
  { key: "all", label: "All time", days: 120 },
];
const ALL_DAYS = 120;

export interface Point {
  date: string;
  label: string;
  visits: number;
  clicks: number;
}

/** Deterministically spreads an all-time total across 120 days, weighted toward weekends and recent weeks. */
export function series(seed: string, totalVisits: number, totalClicks: number): Point[] {
  const r = mulberry32(hashString(seed));
  const w: number[] = [];
  for (let i = 0; i < ALL_DAYS; i++) {
    const day = new Date(DEMO_TODAY - (ALL_DAYS - 1 - i) * 86400000).getUTCDay();
    const weekend = day === 5 || day === 6 ? 1.7 : day === 0 ? 1.2 : 1;
    const growth = 0.45 + (i / ALL_DAYS) * 0.9;
    const spike = r() > 0.94 ? 2.4 : 1;
    w.push((0.35 + r()) * weekend * growth * spike);
  }
  const sum = w.reduce((a, b) => a + b, 0);
  const visits = distribute(w, sum, totalVisits);
  const clicks = distribute(
    w.map((x, i) => x * (0.8 + ((i * 7) % 5) * 0.1)),
    w.reduce((a, x, i) => a + x * (0.8 + ((i * 7) % 5) * 0.1), 0),
    totalClicks
  ).map((c, i) => Math.min(c, visits[i]));
  return w.map((_, i) => {
    const d = new Date(DEMO_TODAY - (ALL_DAYS - 1 - i) * 86400000);
    return {
      date: d.toISOString().slice(0, 10),
      label: new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(d),
      visits: visits[i],
      clicks: clicks[i],
    };
  });
}

function distribute(w: number[], sum: number, total: number) {
  const raw = w.map((x) => (x / sum) * total);
  const floor = raw.map(Math.floor);
  let rem = total - floor.reduce((a, b) => a + b, 0);
  const order = raw.map((x, i) => [x - Math.floor(x), i] as const).sort((a, b) => b[0] - a[0]);
  for (let k = 0; k < order.length && rem > 0; k++, rem--) floor[order[k][1]]++;
  return floor;
}

export function mergeSeries(list: Point[][]): Point[] {
  if (!list.length) return series("empty", 0, 0);
  return list[0].map((p, i) => ({
    ...p,
    visits: list.reduce((a, s) => a + s[i].visits, 0),
    clicks: list.reduce((a, s) => a + s[i].clicks, 0),
  }));
}

export function sliceRange(points: Point[], range: Range) {
  const days = RANGES.find((r) => r.key === range)!.days;
  return points.slice(points.length - days);
}

export function summarize(points: Point[], seed = "x") {
  const visits = points.reduce((a, p) => a + p.visits, 0);
  const clicks = points.reduce((a, p) => a + p.clicks, 0);
  const r = mulberry32(hashString(seed + visits));
  const uniqueRate = 0.62 + r() * 0.08;
  const rawRate = 2.45 + r() * 0.35;
  return {
    visits,
    clicks,
    unique: Math.round(visits * uniqueRate),
    raw: Math.round(visits * rawRate),
    ctr: visits ? clicks / visits : 0,
  };
}

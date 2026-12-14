import clsx, { type ClassValue } from "clsx";

export const cn = (...v: ClassValue[]) => clsx(v);

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ALPHA = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function randomCode(len = 6): string {
  let out = "";
  const arr = new Uint32Array(len);
  crypto.getRandomValues(arr);
  for (let i = 0; i < len; i++) out += ALPHA[arr[i] % ALPHA.length];
  return out;
}

export function seededCode(seed: string, len = 6): string {
  const r = mulberry32(hashString(seed));
  let out = "";
  for (let i = 0; i < len; i++) out += ALPHA[Math.floor(r() * ALPHA.length)];
  return out;
}

export function uid(prefix = "id"): string {
  return `${prefix}_${randomCode(8)}`;
}

export const eur = (n: number) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 }).format(n);

export const num = (n: number) => new Intl.NumberFormat("en-GB").format(Math.round(n));

export const fmtDate = (iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", ...opts }).format(new Date(iso));

export const fmtDateTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export function validUrl(raw: string): { ok: boolean; url?: URL; error?: string } {
  const v = raw.trim();
  if (!v) return { ok: false, error: "Enter a destination URL." };
  let candidate = v;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(candidate)) candidate = `https://${candidate}`;
  try {
    const u = new URL(candidate);
    if (u.protocol !== "http:" && u.protocol !== "https:") return { ok: false, error: "Only http and https destinations are allowed." };
    if (!u.hostname.includes(".") || u.hostname.endsWith(".")) return { ok: false, error: "Enter a complete web address, such as example.com." };
    return { ok: true, url: u };
  } catch {
    return { ok: false, error: "This does not look like a valid web address." };
  }
}

export function normalizeUrl(raw: string): string {
  const r = validUrl(raw);
  return r.ok && r.url ? r.url.toString() : raw.trim();
}

export function domainOf(raw: string): string {
  const r = validUrl(raw);
  return r.ok && r.url ? r.url.hostname.replace(/^www\./, "") : raw;
}

export type DestinationKind =
  | "instagram"
  | "linkedin"
  | "spotify"
  | "youtube"
  | "tiktok"
  | "x"
  | "github"
  | "portfolio"
  | "website"
  | "company"
  | "custom";

const KINDS: { test: RegExp; kind: DestinationKind; label: string; name: string }[] = [
  { test: /(^|\.)instagram\.com$/, kind: "instagram", label: "Connect on Instagram", name: "Instagram" },
  { test: /(^|\.)linkedin\.com$/, kind: "linkedin", label: "Connect on LinkedIn", name: "LinkedIn" },
  { test: /(^|\.)spotify\.com$/, kind: "spotify", label: "Listen on Spotify", name: "Spotify" },
  { test: /(^|\.)(youtube\.com|youtu\.be)$/, kind: "youtube", label: "Watch on YouTube", name: "YouTube" },
  { test: /(^|\.)tiktok\.com$/, kind: "tiktok", label: "Follow on TikTok", name: "TikTok" },
  { test: /(^|\.)(x\.com|twitter\.com)$/, kind: "x", label: "Follow on X", name: "X" },
  { test: /(^|\.)github\.com$/, kind: "github", label: "View on GitHub", name: "GitHub" },
  { test: /(^|\.)(behance\.net|dribbble\.com|cargo\.site|format\.com|vsco\.co)$/, kind: "portfolio", label: "View portfolio", name: "Portfolio" },
];

export function detectDestination(raw: string): { kind: DestinationKind; label: string; name: string } {
  const r = validUrl(raw);
  if (!r.ok || !r.url) return { kind: "custom", label: "Visit link", name: "Custom link" };
  const host = r.url.hostname.replace(/^www\./, "");
  for (const k of KINDS) if (k.test.test(host)) return { kind: k.kind, label: k.label, name: k.name };
  if (/(studio|agency|group|labs|company|\.co$|\.io$|ventures|partners|consulting)/.test(host))
    return { kind: "company", label: "Explore our company", name: "Company website" };
  if (/(portfolio|works|design)/.test(host)) return { kind: "portfolio", label: "View portfolio", name: "Portfolio" };
  if (r.url.pathname === "/" || r.url.pathname === "") return { kind: "website", label: "Visit website", name: "Personal website" };
  return { kind: "custom", label: "Visit link", name: "Custom link" };
}

export async function fileToDataUrl(file: File, max = 320): Promise<string> {
  const src = await new Promise<string>((res, rej) => {
    const fr = new FileReader();
    fr.onload = () => res(String(fr.result));
    fr.onerror = rej;
    fr.readAsDataURL(file);
  });
  const img = await new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
  const s = Math.min(img.width, img.height);
  const c = document.createElement("canvas");
  c.width = max;
  c.height = max;
  const ctx = c.getContext("2d");
  if (!ctx) return src;
  ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, max, max);
  return c.toDataURL("image/jpeg", 0.82);
}

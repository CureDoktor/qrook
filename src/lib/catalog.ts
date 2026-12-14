import type { Product, ShippingOption, Size, TemplateKey, ThemeKey } from "./types";

const stock = (o: Partial<Record<Size, number>> = {}): Record<Size, number> => ({
  XS: 14,
  S: 32,
  M: 46,
  L: 41,
  XL: 22,
  XXL: 9,
  ...o,
});

export const COLLECTION_NAME = "Collection 001 / The Original";
export const PRICE = 79;

export const PRODUCTS: Product[] = [
  {
    slug: "ember",
    name: "QROOK Ember",
    short: "Ember",
    gender: "men",
    garment: "black",
    garmentLabel: "Obsidian black",
    qrColor: "#B47C50",
    qrLabel: "Matte bronze",
    accentKey: "bronze",
    mood: "Warm, understated, sophisticated",
    tagline: "Warmth, held quietly.",
    description:
      "A deep black structured tee carrying a matte bronze QROOK signature. Ember is the warmest expression of the Original collection: understated in daylight, quietly luminous at night.",
    price: 79,
    fit: "Structured",
    featured: 2,
    stock: stock({ XXL: 4 }),
    serialPrefix: "EM",
  },
  {
    slug: "sterling",
    name: "QROOK Sterling",
    short: "Sterling",
    gender: "men",
    garment: "black",
    garmentLabel: "Obsidian black",
    qrColor: "#C1C5CB",
    qrLabel: "Matte silver",
    accentKey: "silver",
    mood: "Modern, precise, architectural",
    tagline: "Precision, worn lightly.",
    description:
      "Matte silver geometry against deep black cotton. Sterling is the most architectural piece in the collection, cut with a clean structured shoulder and a precise ribbed collar.",
    price: 79,
    fit: "Structured",
    featured: 3,
    stock: stock({ XS: 0 }),
    serialPrefix: "ST",
  },
  {
    slug: "aurum",
    name: "QROOK Aurum",
    short: "Aurum",
    gender: "men",
    garment: "black",
    garmentLabel: "Obsidian black",
    qrColor: "#C5A66B",
    qrLabel: "Matte gold",
    accentKey: "gold",
    mood: "Confident, luxurious, refined",
    tagline: "Confidence, without announcement.",
    description:
      "A matte gold QROOK signature on obsidian black. Aurum is confident rather than loud, with a softly muted metallic finish designed to read refined under evening light.",
    price: 79,
    fit: "Structured",
    featured: 1,
    stock: stock(),
    serialPrefix: "AU",
  },
  {
    slug: "blush",
    name: "QROOK Blush",
    short: "Blush",
    gender: "women",
    garment: "white",
    garmentLabel: "Warm white",
    qrColor: "#D16C91",
    qrLabel: "Rose",
    accentKey: "rose",
    mood: "Soft, expressive, contemporary",
    tagline: "Softness with intent.",
    description:
      "Warm white premium cotton with a rose QROOK signature. Blush pairs a soft, contemporary colour with a sharply tailored women's cut.",
    price: 79,
    fit: "Tailored",
    featured: 4,
    stock: stock(),
    serialPrefix: "BL",
  },
  {
    slug: "rouge",
    name: "QROOK Rouge",
    short: "Rouge",
    gender: "women",
    garment: "white",
    garmentLabel: "Warm white",
    qrColor: "#A51F35",
    qrLabel: "Deep crimson",
    accentKey: "crimson",
    mood: "Confident, bold, elegant",
    tagline: "Boldness, perfectly composed.",
    description:
      "Deep crimson on warm white. Rouge is the collection's boldest statement, balanced by a clean silhouette and a refined ribbed neckline.",
    price: 79,
    fit: "Tailored",
    featured: 5,
    stock: stock({ L: 3, XL: 0 }),
    serialPrefix: "RG",
  },
  {
    slug: "amethyst",
    name: "QROOK Amethyst",
    short: "Amethyst",
    gender: "women",
    garment: "white",
    garmentLabel: "Warm white",
    qrColor: "#7752A5",
    qrLabel: "Deep violet",
    accentKey: "violet",
    mood: "Distinctive, creative, sophisticated",
    tagline: "Distinction, in a deeper tone.",
    description:
      "A deep violet QROOK signature on warm white cotton. Amethyst is for the creative and the considered: distinctive without ever trying too hard.",
    price: 79,
    fit: "Tailored",
    featured: 6,
    stock: stock(),
    serialPrefix: "AM",
  },
];

export const getProduct = (slug: string) => PRODUCTS.find((p) => p.slug === slug);
export const productOrThrow = (slug: string) => getProduct(slug) ?? PRODUCTS[0];

export const SPECS = [
  ["Fabric", "240 GSM premium cotton"],
  ["Yarn", "Long-staple compact combed cotton"],
  ["Fit", "Premium structured fit"],
  ["Collar", "Reinforced ribbed collar"],
  ["Construction", "Carefully finished seams, pre-shrunk fabric"],
  ["Front", "Durable embroidered QROOK symbol"],
  ["Back", "Precision matte QR decoration, approx. 24 cm"],
  ["Identity", "Individual serial number and permanent digital identity"],
  ["Presentation", "Premium matte black packaging"],
] as const;

export const CARE = [
  "Machine wash cold, inside out, at 30°C",
  "Wash with similar colours",
  "Do not tumble dry",
  "Iron on reverse, avoiding the QR decoration",
  "Do not bleach or dry clean",
];

export const SIZE_GUIDE: Record<"men" | "women", { size: Size; chest: string; length: string; shoulder: string }[]> = {
  men: [
    { size: "XS", chest: "96", length: "68", shoulder: "43" },
    { size: "S", chest: "102", length: "70", shoulder: "45" },
    { size: "M", chest: "108", length: "72", shoulder: "47" },
    { size: "L", chest: "114", length: "74", shoulder: "49" },
    { size: "XL", chest: "120", length: "76", shoulder: "51" },
    { size: "XXL", chest: "126", length: "78", shoulder: "53" },
  ],
  women: [
    { size: "XS", chest: "84", length: "60", shoulder: "37" },
    { size: "S", chest: "88", length: "62", shoulder: "38.5" },
    { size: "M", chest: "94", length: "64", shoulder: "40" },
    { size: "L", chest: "100", length: "66", shoulder: "41.5" },
    { size: "XL", chest: "106", length: "68", shoulder: "43" },
    { size: "XXL", chest: "112", length: "70", shoulder: "44.5" },
  ],
};

export const SHIPPING_OPTIONS: ShippingOption[] = [
  { id: "standard", label: "Standard delivery", price: 6, eta: "4–6 business days", note: "Tracked, signature not required" },
  { id: "express", label: "Express delivery", price: 14, eta: "1–2 business days", note: "Tracked, priority handling" },
  { id: "courier", label: "Atelier courier", price: 25, eta: "Next business day", note: "Selected cities, hand delivered" },
];

export const GIFT_PRESENTATIONS = [
  { id: "signature", label: "Signature box", price: 0, note: "Matte black box, refined tissue, message card" },
  { id: "atelier", label: "Atelier presentation", price: 12, note: "Hand-wrapped, wax-sealed envelope, linen ribbon" },
] as const;

export const ACCENTS = [
  { key: "champagne", hex: "#B9A17A", label: "Champagne" },
  { key: "ivory", hex: "#F5F3EF", label: "Ivory" },
  { key: "bronze", hex: "#B47C50", label: "Bronze" },
  { key: "silver", hex: "#C1C5CB", label: "Silver" },
  { key: "gold", hex: "#C5A66B", label: "Gold" },
  { key: "rose", hex: "#D16C91", label: "Rose" },
  { key: "crimson", hex: "#A51F35", label: "Crimson" },
  { key: "violet", hex: "#7752A5", label: "Violet" },
];

export const THEMES: Record<ThemeKey, { label: string; bg: string; surface: string; text: string; sub: string; line: string; dark: boolean }> = {
  obsidian: { label: "Obsidian", bg: "#090909", surface: "#151515", text: "#F5F3EF", sub: "#A1A1A1", line: "#262626", dark: true },
  carbon: { label: "Carbon", bg: "#151515", surface: "#1F1F1F", text: "#F5F3EF", sub: "#A1A1A1", line: "#2E2E2E", dark: true },
  ivory: { label: "Ivory", bg: "#F5F3EF", surface: "#ECE9E3", text: "#121212", sub: "#5E5B56", line: "#DAD5CC", dark: false },
  stone: { label: "Stone", bg: "#E8E4DC", surface: "#DED9CF", text: "#141414", sub: "#5C5850", line: "#CFC9BD", dark: false },
};

export const TEMPLATES: Record<TemplateKey, { label: string; note: string }> = {
  personal: { label: "Personal", note: "Photo, introduction and your favourite link" },
  professional: { label: "Professional", note: "Role, portfolio and professional network" },
  creator: { label: "Creator", note: "Your work first, with a clear call to action" },
  business: { label: "Business", note: "Company introduction and key destinations" },
  minimal: { label: "Minimal link", note: "A refined branded bridge to one destination" },
};

export const PRODUCTION_STEPS = [
  "Awaiting production",
  "Production file generated",
  "QR decoration printed",
  "Embroidery complete",
  "Quality control passed",
  "QR verification confirmed",
  "Packed",
  "Shipped",
  "Delivered",
];

export const ORDER_STAGES = [
  "Order confirmed",
  "Preparing your QROOK",
  "Personalized production",
  "Quality control",
  "Ready to ship",
  "Shipped",
  "Delivered",
];

/** Map the least advanced garment's production step to the customer-facing order stage. */
export function orderStageFromProduction(minStep: number): number {
  if (minStep >= 8) return 6;
  if (minStep >= 7) return 5;
  if (minStep >= 6) return 4;
  if (minStep >= 4) return 3;
  if (minStep >= 2) return 2;
  if (minStep >= 1) return 1;
  return 0;
}

export function bundleFor(units: number): { label: string; rate: number } | null {
  if (units >= 6) return { label: "QROOK Circle — 6+ garments", rate: 0.12 };
  if (units >= 3) return { label: "QROOK Trinity — 3 garments", rate: 0.08 };
  if (units >= 2) return { label: "QROOK Together — 2 garments", rate: 0.05 };
  return null;
}

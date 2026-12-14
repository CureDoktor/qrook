import type {
  ActivationCode,
  Collection,
  Garment,
  Identity,
  Inquiry,
  Member,
  Order,
  OrderLine,
  Report,
  Size,
  Transfer,
  User,
  Workspace,
} from "./types";
import { getProduct } from "./catalog";
import { hashString, mulberry32, seededCode } from "./utils";

export const DEMO_EMAIL = "nikola@qrook.demo";
export const DEMO_USER_ID = "u_nikola";
export const DEMO_WORKSPACE_ID = "studio-north";
export const SAMPLE_ACTIVATION_CODES = ["QRK-7K4M-2P9X", "QRK-3HTW-8C6V"];

export const DEMO_CODES = {
  personal: "a8K2xP",
  professional: "Am7Rq2",
  company: "sN4vT8",
  minimal: "mL3kQ9",
  unconfigured: "uC9wE1",
  gift: "gF5hJ3",
  paused: "pZ2nB6",
  moderated: "mD8xR4",
  invalid: "x0x0x0",
};

const users: User[] = [
  { id: DEMO_USER_ID, email: DEMO_EMAIL, name: "Nikola", role: "company-admin", workspaceIds: [DEMO_WORKSPACE_ID], createdAt: "2026-09-18T10:12:00Z", city: "Belgrade" },
  { id: "u_alex", email: "alex@morgan.studio", name: "Alex Morgan", role: "customer", workspaceIds: [], createdAt: "2026-08-02T09:00:00Z", city: "London" },
  { id: "u_lena", email: "lena.hart@mail.demo", name: "Lena Hart", role: "customer", workspaceIds: [], createdAt: "2026-09-29T15:20:00Z", city: "Copenhagen" },
  { id: "u_ivan", email: "ivan.r@mail.demo", name: "Ivan Radić", role: "customer", workspaceIds: [], createdAt: "2026-07-21T18:05:00Z", city: "Zagreb" },
  { id: "u_marco", email: "marco.bellini@mail.demo", name: "Marco Bellini", role: "customer", workspaceIds: [], createdAt: "2026-12-08T11:40:00Z", city: "Milan" },
  { id: "u_sofia", email: "sofia.l@mail.demo", name: "Sofia Lindqvist", role: "customer", workspaceIds: [], createdAt: "2026-12-11T08:15:00Z", city: "Stockholm" },
  { id: "u_jonas", email: "jonas.weber@mail.demo", name: "Jonas Weber", role: "customer", workspaceIds: [], createdAt: "2026-12-13T19:30:00Z", city: "Berlin" },
];

const identities: Identity[] = [
  {
    id: "id_social",
    ownerType: "user",
    ownerId: DEMO_USER_ID,
    name: "Social",
    template: "personal",
    displayName: "Nikola",
    bio: "Entrepreneur. Creator. Explorer.",
    initials: "N",
    primaryUrl: "https://instagram.com/nikola.qrook",
    primaryLabel: "Connect on Instagram",
    links: [{ id: "l1", label: "Explore my work", url: "https://nikola.studio" }],
    theme: "obsidian",
    accent: "#B9A17A",
    updatedAt: "2026-12-12T18:40:00Z",
  },
  {
    id: "id_pro",
    ownerType: "user",
    ownerId: DEMO_USER_ID,
    name: "Professional",
    template: "professional",
    displayName: "Nikola",
    bio: "Founder at QROOK. Brand, product and connected experiences.",
    initials: "N",
    primaryUrl: "https://linkedin.com/in/nikola-qrook",
    primaryLabel: "Connect on LinkedIn",
    links: [
      { id: "l1", label: "View portfolio", url: "https://nikola.studio/work" },
      { id: "l2", label: "Book a meeting", url: "https://nikola.studio/meet" },
    ],
    theme: "carbon",
    accent: "#C1C5CB",
    updatedAt: "2026-12-03T09:15:00Z",
  },
  {
    id: "id_business",
    ownerType: "user",
    ownerId: DEMO_USER_ID,
    name: "Business",
    template: "business",
    displayName: "Northline Ventures",
    bio: "Brand partnerships, private events and considered collaborations.",
    initials: "NV",
    primaryUrl: "https://northline.ventures",
    primaryLabel: "Explore our company",
    links: [{ id: "l1", label: "Contact the team", url: "https://northline.ventures/contact" }],
    theme: "ivory",
    accent: "#B47C50",
    updatedAt: "2026-11-21T14:02:00Z",
  },
  {
    id: "id_alex",
    ownerType: "user",
    ownerId: "u_alex",
    name: "Professional",
    template: "professional",
    displayName: "Alex Morgan",
    bio: "Product Designer & Creative Director",
    initials: "AM",
    primaryUrl: "https://alexmorgan.design",
    primaryLabel: "View portfolio",
    links: [{ id: "l1", label: "Connect on LinkedIn", url: "https://linkedin.com/in/alexmorgan" }],
    theme: "stone",
    accent: "#141414",
    updatedAt: "2026-11-02T10:00:00Z",
  },
  {
    id: "id_lena_min",
    ownerType: "user",
    ownerId: "u_lena",
    name: "Studio link",
    template: "minimal",
    displayName: "Atelier Mara",
    bio: "",
    primaryUrl: "https://ateliermara.com",
    primaryLabel: "Visit website",
    links: [],
    theme: "ivory",
    accent: "#D16C91",
    updatedAt: "2026-10-10T10:00:00Z",
  },
  {
    id: "id_lena",
    ownerType: "user",
    ownerId: "u_lena",
    name: "Personal",
    template: "personal",
    displayName: "Lena Hart",
    bio: "Ceramicist. Copenhagen.",
    initials: "LH",
    primaryUrl: "https://instagram.com/lena.hart.studio",
    primaryLabel: "Connect on Instagram",
    links: [],
    theme: "stone",
    accent: "#7752A5",
    updatedAt: "2026-10-12T10:00:00Z",
  },
  {
    id: "id_ivan",
    ownerType: "user",
    ownerId: "u_ivan",
    name: "Personal",
    template: "minimal",
    displayName: "Ivan R.",
    bio: "",
    primaryUrl: "https://free-prize-claim.example.net/win",
    primaryLabel: "Visit link",
    links: [],
    theme: "obsidian",
    accent: "#B9A17A",
    updatedAt: "2026-11-30T10:00:00Z",
    moderation: "disabled",
    moderationReason: "Misleading destination reported by visitors. Destination disabled after review.",
  },
  {
    id: "id_marco",
    ownerType: "user",
    ownerId: "u_marco",
    name: "Personal",
    template: "personal",
    displayName: "Marco Bellini",
    bio: "Architect. Milano.",
    initials: "MB",
    primaryUrl: "https://bit.ly/3marco-exclusive",
    primaryLabel: "Visit link",
    links: [],
    theme: "obsidian",
    accent: "#C5A66B",
    updatedAt: "2026-12-12T10:00:00Z",
  },
  {
    id: "id_sn_company",
    ownerType: "workspace",
    ownerId: DEMO_WORKSPACE_ID,
    name: "Company",
    template: "business",
    displayName: "Studio North",
    bio: "Designing meaningful experiences.",
    initials: "SN",
    primaryUrl: "https://studionorth.co",
    primaryLabel: "Explore our company",
    links: [
      { id: "l1", label: "Meet our team", url: "https://studionorth.co/team" },
      { id: "l2", label: "Discover QROOK Teams", url: "/teams" },
    ],
    theme: "obsidian",
    accent: "#B9A17A",
    updatedAt: "2026-12-01T12:00:00Z",
  },
  {
    id: "id_sn_eng",
    ownerType: "workspace",
    ownerId: DEMO_WORKSPACE_ID,
    name: "Engineering careers",
    template: "business",
    displayName: "Engineering at Studio North",
    bio: "We build the systems behind meaningful experiences. We are hiring.",
    initials: "SN",
    primaryUrl: "https://studionorth.co/careers/engineering",
    primaryLabel: "See open roles",
    links: [{ id: "l1", label: "Read our engineering journal", url: "https://studionorth.co/journal" }],
    theme: "carbon",
    accent: "#C1C5CB",
    updatedAt: "2026-11-18T12:00:00Z",
  },
  {
    id: "id_sn_conf",
    ownerType: "workspace",
    ownerId: DEMO_WORKSPACE_ID,
    name: "Signal Conference 2026",
    template: "creator",
    displayName: "Studio North at Signal",
    bio: "Join our talk on connected experiences, Hall B, 14:30.",
    initials: "SN",
    primaryUrl: "https://studionorth.co/signal-2026",
    primaryLabel: "Watch the talk",
    links: [{ id: "l1", label: "Download the deck", url: "https://studionorth.co/signal-2026/deck" }],
    theme: "ivory",
    accent: "#C5A66B",
    updatedAt: "2026-11-25T12:00:00Z",
  },
  {
    id: "id_sn_mila",
    ownerType: "workspace",
    ownerId: DEMO_WORKSPACE_ID,
    name: "Mila Novak",
    template: "professional",
    displayName: "Mila Novak",
    bio: "Principal Engineer, Platform",
    initials: "MN",
    primaryUrl: "https://linkedin.com/in/milanovak",
    primaryLabel: "Connect on LinkedIn",
    links: [],
    theme: "carbon",
    accent: "#C1C5CB",
    updatedAt: "2026-11-28T12:00:00Z",
  },
];

let serialCounter = 140;
const serial = (slug: string) => {
  const p = getProduct(slug)!;
  serialCounter += 1;
  return `QRK-001-${p.serialPrefix}-${String(serialCounter).padStart(6, "0")}`;
};

function g(
  id: string,
  slug: string,
  size: Size,
  code: string,
  rest: Partial<Garment>
): Garment {
  return {
    id,
    productSlug: slug,
    size,
    serial: serial(slug),
    code,
    ownerType: "user",
    ownerId: null,
    identityId: null,
    status: "active",
    orderId: null,
    purchasedAt: "2026-09-18T10:12:00Z",
    intent: "personal",
    visits: 0,
    clicks: 0,
    production: 8,
    ...rest,
  };
}

const garments: Garment[] = [
  g("g_n1", "aurum", "M", DEMO_CODES.personal, { ownerId: DEMO_USER_ID, identityId: "id_social", orderId: "o_10428", visits: 241, clicks: 124 }),
  g("g_n2", "sterling", "M", "Sm4Tq7", { ownerId: DEMO_USER_ID, identityId: "id_pro", orderId: "o_10428", visits: 187, clicks: 86 }),
  g("g_n3", "ember", "L", "Eb7Nw3", { ownerId: DEMO_USER_ID, identityId: "id_business", orderId: "o_10611", purchasedAt: "2026-10-30T16:45:00Z", visits: 112, clicks: 52 }),
  g("g_n4", "aurum", "M", "Au9Lr5", { ownerId: DEMO_USER_ID, identityId: "id_social", orderId: "o_10428", visits: 88, clicks: 40 }),
  g("g_n5", "blush", "S", "Bh3Yc8", { ownerType: null, intent: "gift", status: "pending", orderId: "o_10873", purchasedAt: "2026-12-10T12:20:00Z", production: 2, giftMessage: "For the next opening night. — N.", purchaserEmail: DEMO_EMAIL }),
  g("g_alex", "sterling", "L", DEMO_CODES.professional, { ownerId: "u_alex", identityId: "id_alex", orderId: "o_10355", purchasedAt: "2026-08-02T09:00:00Z", visits: 403, clicks: 211 }),
  g("g_min", "blush", "S", DEMO_CODES.minimal, { ownerId: "u_lena", identityId: "id_lena_min", orderId: "o_10502", purchasedAt: "2026-09-29T15:20:00Z", visits: 96, clicks: 71 }),
  g("g_unc", "rouge", "M", DEMO_CODES.unconfigured, { ownerId: "u_lena", identityId: null, status: "unconfigured", orderId: "o_10502", purchasedAt: "2026-09-29T15:20:00Z" }),
  g("g_paused", "amethyst", "S", DEMO_CODES.paused, { ownerId: "u_lena", identityId: "id_lena", status: "paused", orderId: "o_10502", purchasedAt: "2026-09-29T15:20:00Z", visits: 54, clicks: 19 }),
  g("g_gift", "ember", "L", DEMO_CODES.gift, { ownerType: null, intent: "gift", status: "pending", orderId: "o_10790", purchasedAt: "2026-12-02T10:00:00Z", production: 7, giftMessage: "Happy birthday. Wear it well. — L.", purchaserEmail: "lena.hart@mail.demo" }),
  g("g_gift2", "amethyst", "M", "gR2dK6", { ownerType: null, intent: "gift", status: "pending", orderId: "o_10790", purchasedAt: "2026-12-02T10:00:00Z", production: 7, giftMessage: "For the studio. With love.", purchaserEmail: "lena.hart@mail.demo" }),
  g("g_mod", "sterling", "XL", DEMO_CODES.moderated, { ownerId: "u_ivan", identityId: "id_ivan", orderId: "o_10290", purchasedAt: "2026-07-21T18:05:00Z", visits: 212, clicks: 9 }),
  g("g_marco1", "sterling", "M", "kT6pW2", { ownerId: "u_marco", identityId: "id_marco", orderId: "o_10861", purchasedAt: "2026-12-08T11:40:00Z", production: 4, status: "active", visits: 3, clicks: 1 }),
  g("g_marco2", "aurum", "L", "Mb5Hs9", { ownerId: "u_marco", identityId: "id_marco", orderId: "o_10861", purchasedAt: "2026-12-08T11:40:00Z", production: 3, visits: 0, clicks: 0 }),
  g("g_sofia", "rouge", "S", "Sf8Lq4", { ownerId: "u_sofia", identityId: null, status: "unconfigured", orderId: "o_10866", purchasedAt: "2026-12-11T08:15:00Z", production: 1 }),
  g("g_jonas1", "ember", "XL", "Jw2Ex7", { ownerId: "u_jonas", identityId: null, status: "unconfigured", orderId: "o_10870", purchasedAt: "2026-12-13T19:30:00Z", production: 0 }),
  g("g_jonas2", "blush", "S", "Jw6Gb3", { ownerType: null, intent: "gift", status: "pending", orderId: "o_10870", purchasedAt: "2026-12-13T19:30:00Z", production: 0, giftMessage: "Congratulations on the new studio.", purchaserEmail: "jonas.weber@mail.demo" }),
];

/* ---------------- Studio North workspace ---------------- */

const workspaces: Workspace[] = [
  { id: DEMO_WORKSPACE_ID, name: "Studio North", tagline: "Designing meaningful experiences.", plan: "QROOK Teams", country: "Denmark" },
];

const collections: Collection[] = [
  { id: "col_summer", workspaceId: DEMO_WORKSPACE_ID, name: "Summer Team Building", description: "Company offsite, Hornbæk. Every garment opens the Studio North company page.", mode: "company", identityId: "id_sn_company", paused: false, createdAt: "2026-06-12T09:00:00Z" },
  { id: "col_eng", workspaceId: DEMO_WORKSPACE_ID, name: "Engineering Team", description: "Everyday wear for the platform and product engineering teams.", mode: "employee", identityId: "id_sn_eng", paused: false, createdAt: "2026-09-04T09:00:00Z" },
  { id: "col_conf", workspaceId: DEMO_WORKSPACE_ID, name: "Tech Conference", description: "Signal Conference 2026 booth and speaker team.", mode: "campaign", identityId: "id_sn_conf", paused: false, createdAt: "2026-11-10T09:00:00Z" },
];

const memberNames = [
  ["Mila Novak", "Principal Engineer"],
  ["Jakob Sørensen", "Engineering Manager"],
  ["Ana Ferreira", "Frontend Engineer"],
  ["Tobias Krüger", "Platform Engineer"],
  ["Emma Lund", "Data Engineer"],
  ["Rafael Ortiz", "Backend Engineer"],
  ["Ida Holm", "Mobile Engineer"],
  ["Oskar Berg", "Site Reliability"],
  ["Nora Eriksen", "Security Engineer"],
  ["Lucas Moreau", "Backend Engineer"],
  ["Freja Dahl", "QA Lead"],
  ["Viktor Petrov", "Frontend Engineer"],
  ["Maja Kowalska", "Design Engineer"],
  ["Elias Nyström", "Platform Engineer"],
  ["Sara Conti", "ML Engineer"],
  ["Henrik Aas", "Staff Engineer"],
  ["Lea Fischer", "Backend Engineer"],
  ["Mateo Rossi", "Frontend Engineer"],
  ["Astrid Vik", "Engineering Manager"],
  ["Noah Jensen", "DevOps Engineer"],
  ["Clara Weiss", "Data Engineer"],
  ["Felix Lang", "Mobile Engineer"],
  ["Sofie Brandt", "Engineer, Payments"],
  ["Adam Novák", "Engineer, Growth"],
];

const members: Member[] = memberNames.map(([name, role], i) => ({
  id: `m_${i + 1}`,
  workspaceId: DEMO_WORKSPACE_ID,
  name,
  role,
  email: `${name.split(" ")[0].toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")}@studionorth.co`,
  identityId: i === 0 ? "id_sn_mila" : undefined,
  invited: i < 4,
}));

function buildWorkspaceGarments(): Garment[] {
  const out: Garment[] = [];
  const plan: { col: string; items: [string, number][]; assigned: number; identity: string }[] = [
    { col: "col_summer", items: [["ember", 15], ["sterling", 10], ["blush", 15], ["amethyst", 10]], assigned: 50, identity: "id_sn_company" },
    { col: "col_eng", items: [["sterling", 18], ["amethyst", 12]], assigned: 24, identity: "id_sn_eng" },
    { col: "col_conf", items: [["aurum", 12], ["rouge", 8]], assigned: 12, identity: "id_sn_conf" },
  ];
  const sizes: Size[] = ["S", "M", "M", "L", "L", "XL", "M", "S"];
  let n = 0;
  const rand = mulberry32(hashString("studio-north-visits"));
  const weights: number[] = [];
  for (const p of plan) {
    let idx = 0;
    for (const [slug, count] of p.items) {
      for (let k = 0; k < count; k++) {
        const assigned = idx < p.assigned;
        const code = n === 0 ? DEMO_CODES.company : seededCode(`sn-${n}`);
        const memberIdx = p.col === "col_eng" && assigned ? idx % members.length : undefined;
        const ownIdentity = p.col === "col_eng" && memberIdx === 0;
        out.push({
          id: `g_sn_${String(n + 1).padStart(3, "0")}`,
          productSlug: slug,
          size: sizes[n % sizes.length],
          serial: `QRK-001-${getProduct(slug)!.serialPrefix}-${String(400 + n).padStart(6, "0")}`,
          code,
          ownerType: "workspace",
          ownerId: DEMO_WORKSPACE_ID,
          identityId: assigned ? (ownIdentity ? "id_sn_mila" : p.identity) : null,
          status: assigned ? "active" : "unconfigured",
          orderId: p.col === "col_conf" ? "o_sn_2" : "o_sn_1",
          purchasedAt: p.col === "col_conf" ? "2026-11-10T09:00:00Z" : "2026-06-12T09:00:00Z",
          intent: "company",
          visits: 0,
          clicks: 0,
          production: 8,
          collectionId: p.col,
          memberId: memberIdx !== undefined ? members[memberIdx].id : undefined,
          managedBy: ownIdentity ? "employee" : "company",
        });
        weights.push(assigned ? 0.4 + rand() * (p.col === "col_conf" ? 2.2 : 1.2) : 0);
        idx++;
        n++;
      }
    }
  }
  // Distribute exactly 2,481 valid visits across assigned garments
  const total = 2481;
  const sum = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  out.forEach((gm, i) => {
    const v = Math.floor((weights[i] / sum) * total);
    gm.visits = v;
    gm.clicks = Math.round(v * (0.38 + (i % 5) * 0.03));
    acc += v;
  });
  const firstAssigned = out.findIndex((x) => x.identityId);
  out[firstAssigned].visits += total - acc;
  return out;
}

garments.push(...buildWorkspaceGarments());

/* ---------------- Orders ---------------- */

function line(garmentId: string, extra: Partial<OrderLine> = {}): OrderLine {
  const gm = garments.find((x) => x.id === garmentId)!;
  return {
    productSlug: gm.productSlug,
    size: gm.size,
    ownership: gm.intent === "gift" ? "gift" : "personal",
    identityLabel: gm.identityId ? identities.find((i) => i.id === gm.identityId)?.name ?? "Identity" : gm.intent === "gift" ? "Recipient will personalize" : "Personalize later",
    garmentId,
    price: 79,
    ...extra,
  };
}

const addr = (firstName: string, lastName: string, city: string, country: string, street: string, postal: string) => ({
  firstName,
  lastName,
  city,
  country,
  street,
  postal,
});

function order(
  id: string,
  number: string,
  createdAt: string,
  userId: string,
  email: string,
  name: string,
  lines: OrderLine[],
  delivery: Order["delivery"],
  shipId: "standard" | "express" | "courier" = "standard",
  extra: Partial<Order> = {}
): Order {
  const ship = { standard: { id: "standard", label: "Standard delivery", price: 6, eta: "4–6 business days" }, express: { id: "express", label: "Express delivery", price: 14, eta: "1–2 business days" }, courier: { id: "courier", label: "Atelier courier", price: 25, eta: "Next business day" } }[shipId];
  const subtotal = lines.length * 79;
  const rate = lines.length >= 6 ? 0.12 : lines.length >= 3 ? 0.08 : lines.length >= 2 ? 0.05 : 0;
  const discount = Math.round(subtotal * rate * 100) / 100;
  const giftWrap = extra.giftWrap ?? 0;
  return {
    id,
    number,
    createdAt,
    email,
    customerName: name,
    userId,
    lines,
    delivery,
    shipping: ship,
    payment: "Demo card payment",
    subtotal,
    discount,
    discountLabel: rate ? (lines.length >= 3 ? "QROOK Trinity — 3 garments" : "QROOK Together — 2 garments") : undefined,
    giftWrap,
    total: subtotal - discount + ship.price + giftWrap,
    verified: true,
    ...extra,
  };
}

const orders: Order[] = [
  order("o_10428", "QRK-10428", "2026-09-18T10:12:00Z", DEMO_USER_ID, DEMO_EMAIL, "Nikola", [line("g_n1"), line("g_n2"), line("g_n4")], addr("Nikola", "C.", "Belgrade", "Serbia", "Kneza Miloša 12", "11000"), "express"),
  order("o_10611", "QRK-10611", "2026-10-30T16:45:00Z", DEMO_USER_ID, DEMO_EMAIL, "Nikola", [line("g_n3")], addr("Nikola", "C.", "Belgrade", "Serbia", "Kneza Miloša 12", "11000")),
  order("o_10873", "QRK-10873", "2026-12-10T12:20:00Z", DEMO_USER_ID, DEMO_EMAIL, "Nikola", [line("g_n5", { giftRecipient: "Sara", giftMessage: "For the next opening night. — N.", presentation: "Atelier presentation" })], addr("Nikola", "C.", "Belgrade", "Serbia", "Kneza Miloša 12", "11000"), "express", { giftWrap: 12 }),
  order("o_10355", "QRK-10355", "2026-08-02T09:00:00Z", "u_alex", "alex@morgan.studio", "Alex Morgan", [line("g_alex")], addr("Alex", "Morgan", "London", "United Kingdom", "14 Redchurch Street", "E2 7DJ")),
  order("o_10502", "QRK-10502", "2026-09-29T15:20:00Z", "u_lena", "lena.hart@mail.demo", "Lena Hart", [line("g_min"), line("g_unc"), line("g_paused")], addr("Lena", "Hart", "Copenhagen", "Denmark", "Jægersborggade 41", "2200")),
  order("o_10790", "QRK-10790", "2026-12-02T10:00:00Z", "u_lena", "lena.hart@mail.demo", "Lena Hart", [line("g_gift", { giftRecipient: "Daniel", giftMessage: "Happy birthday. Wear it well. — L." , presentation: "Signature box"}), line("g_gift2", { giftRecipient: "Mette", giftMessage: "For the studio. With love.", presentation: "Signature box" })], addr("Lena", "Hart", "Copenhagen", "Denmark", "Jægersborggade 41", "2200"), "express"),
  order("o_10290", "QRK-10290", "2026-07-21T18:05:00Z", "u_ivan", "ivan.r@mail.demo", "Ivan Radić", [line("g_mod")], addr("Ivan", "Radić", "Zagreb", "Croatia", "Ilica 88", "10000")),
  order("o_10861", "QRK-10861", "2026-12-08T11:40:00Z", "u_marco", "marco.bellini@mail.demo", "Marco Bellini", [line("g_marco1"), line("g_marco2")], addr("Marco", "Bellini", "Milan", "Italy", "Via Tortona 31", "20144"), "courier"),
  order("o_10866", "QRK-10866", "2026-12-11T08:15:00Z", "u_sofia", "sofia.l@mail.demo", "Sofia Lindqvist", [line("g_sofia")], addr("Sofia", "Lindqvist", "Stockholm", "Sweden", "Hornsgatan 64", "118 21")),
  order("o_10870", "QRK-10870", "2026-12-13T19:30:00Z", "u_jonas", "jonas.weber@mail.demo", "Jonas Weber", [line("g_jonas1"), line("g_jonas2", { giftRecipient: "Paula", giftMessage: "Congratulations on the new studio.", presentation: "Signature box" })], addr("Jonas", "Weber", "Berlin", "Germany", "Torstraße 140", "10119")),
];

const activationCodes: ActivationCode[] = [
  { code: SAMPLE_ACTIVATION_CODES[0], garmentId: "g_gift", redeemed: false },
  { code: SAMPLE_ACTIVATION_CODES[1], garmentId: "g_gift2", redeemed: false },
  { code: "QRK-5VQX-4JNA", garmentId: "g_n5", redeemed: false },
  { code: "QRK-9DKE-6RMT", garmentId: "g_jonas2", redeemed: false },
];

const transfers: Transfer[] = [];

const inquiries: Inquiry[] = [
  { id: "inq_1", createdAt: "2026-12-09T13:00:00Z", company: "Halden Hotels", contact: "Maria Halden", email: "maria@haldenhotels.demo", quantity: 140, variants: ["Sterling", "Blush"], use: "Premium hospitality uniforms", experience: "Company identity", branding: "Hotel crest on packaging card", message: "We would like to explore QROOK for our front-of-house team across three properties.", status: "contacted" },
  { id: "inq_2", createdAt: "2026-12-12T09:30:00Z", company: "Frame Conference", contact: "Daniel Ek", email: "daniel@frameconf.demo", quantity: 60, variants: ["Aurum", "Amethyst"], use: "Conference speakers", experience: "Campaign mode", branding: "None", message: "Speaker gifts for Frame 2027 in Lisbon.", status: "new" },
];

const reports: Report[] = [
  { id: "rep_1", garmentCode: DEMO_CODES.moderated, identityId: "id_ivan", reason: "Misleading destination", detail: "Link promises a prize and asks for card details.", createdAt: "2026-11-29T21:10:00Z", status: "disabled", decisionNote: "Destination impersonates a prize draw. Disabled pending owner update." },
  { id: "rep_2", garmentCode: "kT6pW2", identityId: "id_marco", reason: "Suspicious shortened link", detail: "Shortened URL hides the final destination.", createdAt: "2026-12-12T22:41:00Z", status: "open" },
  { id: "rep_3", garmentCode: DEMO_CODES.professional, identityId: "id_alex", reason: "Impersonation", detail: "Reporter believed this was not the real Alex Morgan.", createdAt: "2026-11-04T08:00:00Z", status: "approved", decisionNote: "Ownership verified through purchase record. No action." },
];

export interface SeedState {
  users: User[];
  identities: Identity[];
  garments: Garment[];
  orders: Order[];
  activationCodes: ActivationCode[];
  transfers: Transfer[];
  inquiries: Inquiry[];
  reports: Report[];
  workspaces: Workspace[];
  collections: Collection[];
  members: Member[];
}

export function createSeed(): SeedState {
  return JSON.parse(
    JSON.stringify({ users, identities, garments, orders, activationCodes, transfers, inquiries, reports, workspaces, collections, members })
  );
}

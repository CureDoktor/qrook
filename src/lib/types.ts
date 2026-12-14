export type Gender = "men" | "women";
export type Size = "XS" | "S" | "M" | "L" | "XL" | "XXL";
export const SIZES: Size[] = ["XS", "S", "M", "L", "XL", "XXL"];

export interface Product {
  slug: string;
  name: string;
  short: string;
  gender: Gender;
  garment: "black" | "white";
  garmentLabel: string;
  qrColor: string;
  qrLabel: string;
  accentKey: string;
  mood: string;
  tagline: string;
  description: string;
  price: number;
  fit: string;
  featured: number;
  stock: Record<Size, number>;
  serialPrefix: string;
}

export type TemplateKey = "personal" | "professional" | "creator" | "business" | "minimal";
export type ThemeKey = "obsidian" | "carbon" | "ivory" | "stone";

export interface IdentityLink {
  id: string;
  label: string;
  url: string;
}

export interface Identity {
  id: string;
  ownerType: "user" | "workspace";
  ownerId: string;
  name: string; // internal label, e.g. "Social"
  template: TemplateKey;
  displayName: string;
  bio: string;
  avatar?: string; // data URL
  initials?: string;
  primaryUrl: string;
  primaryLabel: string;
  links: IdentityLink[];
  theme: ThemeKey;
  accent: string;
  updatedAt: string;
  moderation?: "disabled";
  moderationReason?: string;
}

export type GarmentStatus = "active" | "unconfigured" | "paused" | "pending" | "transferred";

export interface Garment {
  id: string;
  productSlug: string;
  size: Size;
  serial: string;
  code: string; // permanent public QR identifier
  ownerType: "user" | "workspace" | null;
  ownerId: string | null;
  identityId: string | null;
  status: GarmentStatus;
  orderId: string | null;
  purchasedAt: string;
  intent: "personal" | "gift" | "company";
  visits: number;
  clicks: number;
  production: number; // 0..8 index into PRODUCTION_STEPS
  collectionId?: string;
  memberId?: string;
  managedBy?: "company" | "employee";
  giftMessage?: string;
  purchaserEmail?: string;
}

export interface IdentityDraft {
  displayName: string;
  bio: string;
  primaryUrl: string;
  primaryLabel: string;
  avatar?: string;
  theme: ThemeKey;
  template: TemplateKey;
  accent: string;
}

export interface GiftDetails {
  recipientName: string;
  message: string;
  presentation: "signature" | "atelier";
}

export type IdentityMode = "new" | "existing" | "same" | "later";

export interface BagUnitConfig {
  ownership: "personal" | "gift";
  identityMode: IdentityMode;
  draft?: IdentityDraft;
  existingIdentityId?: string;
  sameAsKey?: string; // "<lineId>:<unitIndex>"
  gift?: GiftDetails;
}

export interface BagItem {
  id: string;
  productSlug: string;
  size: Size;
  qty: number;
  units: BagUnitConfig[]; // one per unit
}

export interface OrderLine {
  productSlug: string;
  size: Size;
  ownership: "personal" | "gift";
  identityLabel: string;
  giftRecipient?: string;
  giftMessage?: string;
  presentation?: string;
  garmentId: string;
  price: number;
}

export interface Order {
  id: string;
  number: string;
  createdAt: string;
  email: string;
  customerName: string;
  userId: string | null;
  lines: OrderLine[];
  delivery: {
    firstName: string;
    lastName: string;
    country: string;
    city: string;
    postal: string;
    street: string;
    apartment?: string;
  };
  shipping: { id: string; label: string; price: number; eta: string };
  payment: string;
  subtotal: number;
  discount: number;
  discountLabel?: string;
  giftWrap: number;
  total: number;
  delivered?: boolean;
  verified: boolean;
}

export interface ActivationCode {
  code: string;
  garmentId: string;
  redeemed: boolean;
  redeemedBy?: string;
  redeemedAt?: string;
}

export interface Transfer {
  id: string;
  garmentId: string;
  fromUserId: string;
  toEmail: string;
  status: "pending" | "accepted" | "cancelled";
  createdAt: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: "customer" | "company-admin";
  workspaceIds: string[];
  createdAt: string;
  city?: string;
}

export interface Workspace {
  id: string;
  name: string;
  tagline: string;
  plan: string;
  country: string;
}

export interface Collection {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  mode: "company" | "employee" | "campaign" | "gift";
  identityId: string | null;
  paused: boolean;
  createdAt: string;
}

export interface Member {
  id: string;
  workspaceId: string;
  name: string;
  role: string;
  email: string;
  identityId?: string;
  invited?: boolean;
}

export interface Inquiry {
  id: string;
  createdAt: string;
  company: string;
  contact: string;
  email: string;
  quantity: number;
  variants: string[];
  use: string;
  experience: string;
  branding: string;
  message: string;
  status: "new" | "contacted" | "proposal";
}

export interface Report {
  id: string;
  garmentCode: string;
  identityId: string;
  reason: string;
  detail: string;
  createdAt: string;
  status: "open" | "approved" | "disabled" | "restored";
  decisionNote?: string;
}

export interface ShippingOption {
  id: string;
  label: string;
  price: number;
  eta: string;
  note: string;
}

"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { createSeed, DEMO_EMAIL, DEMO_USER_ID, type SeedState } from "./seed";
import { bundleFor, getProduct, GIFT_PRESENTATIONS, PRICE } from "./catalog";
import type {
  BagItem,
  BagUnitConfig,
  Garment,
  Identity,
  IdentityDraft,
  Inquiry,
  Order,
  OrderLine,
  Size,
  User,
} from "./types";
import { detectDestination, normalizeUrl, randomCode, uid } from "./utils";

export interface Toast {
  id: string;
  title: string;
  body?: string;
  tone?: "default" | "success" | "error";
}

interface Session {
  userId: string | null;
  workspaceId: string | null; // active workspace when in company mode
}

export interface CheckoutInput {
  email: string;
  delivery: Order["delivery"];
  shipping: Order["shipping"];
  payment: string;
}

interface Store extends SeedState {
  hydrated: boolean;
  session: Session;
  bag: BagItem[];
  bagOpen: boolean;
  wishlist: string[];
  newsletter: string[];
  toasts: Toast[];
  quickView: string | null;

  // ui
  setBagOpen: (v: boolean) => void;
  setQuickView: (slug: string | null) => void;
  toast: (t: Omit<Toast, "id">) => void;
  dismissToast: (id: string) => void;

  // bag
  addToBag: (slug: string, size: Size, qty: number, units?: BagUnitConfig[]) => void;
  setBagQty: (id: string, qty: number) => void;
  setBagSize: (id: string, size: Size) => void;
  setUnit: (id: string, index: number, patch: Partial<BagUnitConfig>) => void;
  removeFromBag: (id: string) => void;
  clearBag: () => void;
  toggleWishlist: (slug: string) => void;
  subscribe: (email: string) => void;

  // auth
  login: (email: string) => User;
  loginDemo: () => void;
  logout: () => void;
  switchWorkspace: (id: string | null) => void;

  // identities
  createIdentity: (ownerType: "user" | "workspace", ownerId: string, data: Partial<Identity>) => Identity;
  updateIdentity: (id: string, patch: Partial<Identity>) => void;
  duplicateIdentity: (id: string) => Identity | null;
  deleteIdentity: (id: string) => boolean;
  assignIdentity: (garmentIds: string[], identityId: string | null) => void;

  // garments
  setGarmentStatus: (id: string, status: Garment["status"]) => void;
  setProduction: (id: string, step: number) => void;
  recordVisit: (code: string) => void;
  recordClick: (code: string) => void;

  // checkout
  placeOrder: (input: CheckoutInput) => { order: Order; codes: { code: string; garmentId: string }[] };
  verifyOrder: (orderId: string) => void;

  // gifts & transfers
  redeemActivation: (code: string) => { ok: true; garment: Garment } | { ok: false; error: string };
  createTransfer: (garmentId: string, toEmail: string) => string;
  acceptTransfer: (transferId: string) => void;
  cancelTransfer: (transferId: string) => void;

  // business
  addInquiry: (i: Omit<Inquiry, "id" | "createdAt" | "status">) => Inquiry;
  setInquiryStatus: (id: string, status: Inquiry["status"]) => void;
  setCollectionPaused: (id: string, paused: boolean) => void;
  setCollectionIdentity: (collectionId: string, identityId: string) => void;
  assignMember: (garmentId: string, memberId: string | null, managedBy: "company" | "employee") => void;
  releaseToPersonal: (garmentId: string, email: string) => void;

  // moderation
  addReport: (code: string, reason: string, detail: string) => void;
  moderate: (reportId: string, action: "approved" | "disabled" | "restored", note: string) => void;

  reset: () => void;
}

export const unitKey = (lineId: string, i: number) => `${lineId}:${i}`;

function defaultUnits(qty: number, base?: BagUnitConfig): BagUnitConfig[] {
  return Array.from({ length: qty }, () => ({ ...(base ?? { ownership: "personal", identityMode: "later" }) }));
}

export function bagTotals(bag: BagItem[]) {
  const units = bag.reduce((a, b) => a + b.qty, 0);
  const subtotal = units * PRICE;
  const bundle = bundleFor(units);
  const discount = bundle ? Math.round(subtotal * bundle.rate * 100) / 100 : 0;
  const giftWrap = bag.reduce(
    (a, b) =>
      a +
      b.units.reduce((s, u) => s + (u.ownership === "gift" && u.gift?.presentation === "atelier" ? GIFT_PRESENTATIONS[1].price : 0), 0),
    0
  );
  return { units, subtotal, bundle, discount, giftWrap, total: subtotal - discount + giftWrap };
}

function draftToIdentity(draft: IdentityDraft, ownerId: string, name: string): Identity {
  return {
    id: uid("id"),
    ownerType: "user",
    ownerId,
    name,
    template: draft.template,
    displayName: draft.displayName,
    bio: draft.bio,
    avatar: draft.avatar,
    initials: draft.displayName.slice(0, 1).toUpperCase(),
    primaryUrl: normalizeUrl(draft.primaryUrl),
    primaryLabel: draft.primaryLabel || detectDestination(draft.primaryUrl).label,
    links: [],
    theme: draft.theme,
    accent: draft.accent,
    updatedAt: new Date().toISOString(),
  };
}

const PENDING_OWNER = "__pending__";

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      ...createSeed(),
      hydrated: false,
      session: { userId: null, workspaceId: null },
      bag: [],
      bagOpen: false,
      wishlist: [],
      newsletter: [],
      toasts: [],
      quickView: null,

      setBagOpen: (v) => set({ bagOpen: v }),
      setQuickView: (slug) => set({ quickView: slug }),
      toast: (t) => {
        const id = uid("t");
        set((s) => ({ toasts: [...s.toasts.slice(-2), { ...t, id }] }));
        setTimeout(() => get().dismissToast(id), 4200);
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      addToBag: (slug, size, qty, units) => {
        const id = uid("bag");
        set((s) => ({
          bag: [...s.bag, { id, productSlug: slug, size, qty, units: units && units.length === qty ? units : defaultUnits(qty, units?.[0]) }],
          bagOpen: true,
        }));
      },
      setBagQty: (id, qty) =>
        set((s) => ({
          bag: s.bag.map((b) => {
            if (b.id !== id) return b;
            const q = Math.max(1, Math.min(10, qty));
            const units = b.units.slice(0, q);
            while (units.length < q) units.push({ ...(b.units[b.units.length - 1] ?? { ownership: "personal", identityMode: "later" }) });
            return { ...b, qty: q, units };
          }),
        })),
      setBagSize: (id, size) => set((s) => ({ bag: s.bag.map((b) => (b.id === id ? { ...b, size } : b)) })),
      setUnit: (id, index, patch) =>
        set((s) => ({
          bag: s.bag.map((b) =>
            b.id === id ? { ...b, units: b.units.map((u, i) => (i === index ? { ...u, ...patch } : u)) } : b
          ),
        })),
      removeFromBag: (id) =>
        set((s) => ({
          bag: s.bag
            .filter((b) => b.id !== id)
            .map((b) => ({
              ...b,
              units: b.units.map((u) =>
                u.identityMode === "same" && u.sameAsKey?.startsWith(id + ":") ? { ...u, identityMode: "later", sameAsKey: undefined } : u
              ),
            })),
        })),
      clearBag: () => set({ bag: [] }),
      toggleWishlist: (slug) =>
        set((s) => ({ wishlist: s.wishlist.includes(slug) ? s.wishlist.filter((x) => x !== slug) : [...s.wishlist, slug] })),
      subscribe: (email) => set((s) => ({ newsletter: [...s.newsletter, email] })),

      login: (email) => {
        const e = email.trim().toLowerCase();
        let user = get().users.find((u) => u.email === e);
        if (!user) {
          const name = e.split("@")[0].split(/[._-]/)[0];
          user = {
            id: uid("u"),
            email: e,
            name: name.charAt(0).toUpperCase() + name.slice(1),
            role: "customer",
            workspaceIds: [],
            createdAt: new Date().toISOString(),
          };
          set((s) => ({ users: [...s.users, user!] }));
        }
        const uidv = user.id;
        // a completed magic link verifies the email: claim pending personal garments from guest orders
        const pendingOrders = get().orders.filter((o) => o.email === e && !o.verified).map((o) => o.id);
        set((s) => ({
          session: { userId: uidv, workspaceId: null },
          orders: s.orders.map((o) => (pendingOrders.includes(o.id) ? { ...o, verified: true, userId: uidv } : o)),
          garments: s.garments.map((g) => (g.orderId && pendingOrders.includes(g.orderId) && g.ownerId === PENDING_OWNER ? { ...g, ownerId: uidv } : g)),
          identities: s.identities.map((i) => (i.ownerId === PENDING_OWNER && pendingOrders.length ? { ...i, ownerId: uidv } : i)),
        }));
        return user;
      },
      loginDemo: () => set({ session: { userId: DEMO_USER_ID, workspaceId: null } }),
      logout: () => set({ session: { userId: null, workspaceId: null } }),
      switchWorkspace: (id) => set((s) => ({ session: { ...s.session, workspaceId: id } })),

      createIdentity: (ownerType, ownerId, data) => {
        const identity: Identity = {
          id: uid("id"),
          ownerType,
          ownerId,
          name: data.name || "New identity",
          template: data.template || "personal",
          displayName: data.displayName || "",
          bio: data.bio || "",
          avatar: data.avatar,
          initials: (data.displayName || "Q").slice(0, 1).toUpperCase(),
          primaryUrl: data.primaryUrl || "",
          primaryLabel: data.primaryLabel || "",
          links: data.links || [],
          theme: data.theme || "obsidian",
          accent: data.accent || "#B9A17A",
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({ identities: [...s.identities, identity] }));
        return identity;
      },
      updateIdentity: (id, patch) =>
        set((s) => ({
          identities: s.identities.map((i) =>
            i.id === id
              ? {
                  ...i,
                  ...patch,
                  initials: (patch.displayName ?? i.displayName).slice(0, 1).toUpperCase(),
                  updatedAt: new Date().toISOString(),
                }
              : i
          ),
        })),
      duplicateIdentity: (id) => {
        const src = get().identities.find((i) => i.id === id);
        if (!src) return null;
        const copy: Identity = {
          ...src,
          id: uid("id"),
          name: `${src.name} copy`,
          links: src.links.map((l) => ({ ...l, id: uid("l") })),
          updatedAt: new Date().toISOString(),
          moderation: undefined,
          moderationReason: undefined,
        };
        set((s) => ({ identities: [...s.identities, copy] }));
        return copy;
      },
      deleteIdentity: (id) => {
        if (get().garments.some((g) => g.identityId === id)) return false;
        set((s) => ({ identities: s.identities.filter((i) => i.id !== id) }));
        return true;
      },
      assignIdentity: (garmentIds, identityId) =>
        set((s) => ({
          garments: s.garments.map((g) =>
            garmentIds.includes(g.id)
              ? {
                  ...g,
                  identityId,
                  status: g.status === "paused" ? "paused" : identityId ? "active" : "unconfigured",
                }
              : g
          ),
        })),

      setGarmentStatus: (id, status) => set((s) => ({ garments: s.garments.map((g) => (g.id === id ? { ...g, status } : g)) })),
      setProduction: (id, step) => set((s) => ({ garments: s.garments.map((g) => (g.id === id ? { ...g, production: step } : g)) })),
      recordVisit: (code) => set((s) => ({ garments: s.garments.map((g) => (g.code === code ? { ...g, visits: g.visits + 1 } : g)) })),
      recordClick: (code) => set((s) => ({ garments: s.garments.map((g) => (g.code === code ? { ...g, clicks: g.clicks + 1 } : g)) })),

      placeOrder: (input) => {
        const s = get();
        const totals = bagTotals(s.bag);
        const orderId = uid("o");
        const number = `QRK-${10900 + s.orders.length + Math.floor(Math.random() * 40)}`;
        const now = new Date().toISOString();
        const signedIn = s.session.userId;
        const ownerForPersonal = signedIn ?? PENDING_OWNER;
        const newGarments: Garment[] = [];
        const newIdentities: Identity[] = [];
        const codes: { code: string; garmentId: string }[] = [];
        const lines: OrderLine[] = [];
        const keyToIdentity = new Map<string, string>();
        let serialN = 900 + s.garments.length;

        // first pass: create identities for "new" drafts
        s.bag.forEach((item) =>
          item.units.forEach((u, i) => {
            if (u.ownership === "personal" && u.identityMode === "new" && u.draft) {
              const kind = detectDestination(u.draft.primaryUrl).name;
              const ident = draftToIdentity(u.draft, ownerForPersonal, kind === "Custom link" ? "My identity" : kind.replace(" website", ""));
              newIdentities.push(ident);
              keyToIdentity.set(unitKey(item.id, i), ident.id);
            } else if (u.ownership === "personal" && u.identityMode === "existing" && u.existingIdentityId) {
              keyToIdentity.set(unitKey(item.id, i), u.existingIdentityId);
            }
          })
        );

        s.bag.forEach((item) => {
          const p = getProduct(item.productSlug)!;
          item.units.forEach((u, i) => {
            serialN += 1;
            const gid = uid("g");
            let identityId: string | null = null;
            if (u.ownership === "personal") {
              if (u.identityMode === "same" && u.sameAsKey) identityId = keyToIdentity.get(u.sameAsKey) ?? null;
              else identityId = keyToIdentity.get(unitKey(item.id, i)) ?? null;
            }
            const garment: Garment = {
              id: gid,
              productSlug: p.slug,
              size: item.size,
              serial: `QRK-001-${p.serialPrefix}-${String(serialN).padStart(6, "0")}`,
              code: randomCode(6),
              ownerType: u.ownership === "personal" ? "user" : null,
              ownerId: u.ownership === "personal" ? ownerForPersonal : null,
              identityId,
              status: u.ownership === "gift" ? "pending" : identityId ? "active" : "unconfigured",
              orderId,
              purchasedAt: now,
              intent: u.ownership,
              visits: 0,
              clicks: 0,
              production: 0,
              giftMessage: u.gift?.message,
              purchaserEmail: input.email,
            };
            newGarments.push(garment);
            if (u.ownership === "gift") {
              const code = `QRK-${randomCode(4).toUpperCase()}-${randomCode(4).toUpperCase()}`;
              codes.push({ code, garmentId: gid });
            }
            const identName = identityId ? newIdentities.find((x) => x.id === identityId)?.name ?? s.identities.find((x) => x.id === identityId)?.name ?? "Identity" : undefined;
            lines.push({
              productSlug: p.slug,
              size: item.size,
              ownership: u.ownership,
              identityLabel:
                u.ownership === "gift"
                  ? "Recipient will personalize"
                  : identityId
                    ? u.identityMode === "same"
                      ? `Shared · ${identName}`
                      : identName!
                    : "Personalize later",
              giftRecipient: u.gift?.recipientName,
              giftMessage: u.gift?.message,
              presentation: u.ownership === "gift" ? (u.gift?.presentation === "atelier" ? "Atelier presentation" : "Signature box") : undefined,
              garmentId: gid,
              price: PRICE,
            });
          });
        });

        const order: Order = {
          id: orderId,
          number,
          createdAt: now,
          email: input.email.trim().toLowerCase(),
          customerName: `${input.delivery.firstName} ${input.delivery.lastName}`.trim(),
          userId: signedIn,
          lines,
          delivery: input.delivery,
          shipping: input.shipping,
          payment: input.payment,
          subtotal: totals.subtotal,
          discount: totals.discount,
          discountLabel: totals.bundle?.label,
          giftWrap: totals.giftWrap,
          total: totals.total + input.shipping.price,
          verified: !!signedIn,
        };
        set((st) => ({
          orders: [order, ...st.orders],
          garments: [...st.garments, ...newGarments],
          identities: [...st.identities, ...newIdentities],
          activationCodes: [...st.activationCodes, ...codes.map((c) => ({ ...c, redeemed: false }))],
          bag: [],
        }));
        return { order, codes };
      },

      verifyOrder: (orderId) => {
        const o = get().orders.find((x) => x.id === orderId);
        if (!o) return;
        const user = get().login(o.email);
        set((s) => ({
          orders: s.orders.map((x) => (x.id === orderId ? { ...x, verified: true, userId: user.id } : x)),
          garments: s.garments.map((g) => (g.orderId === orderId && g.ownerId === PENDING_OWNER ? { ...g, ownerId: user.id } : g)),
          identities: s.identities.map((i) => (i.ownerId === PENDING_OWNER ? { ...i, ownerId: user.id } : i)),
        }));
      },

      redeemActivation: (raw) => {
        const code = raw.trim().toUpperCase();
        const s = get();
        const ac = s.activationCodes.find((a) => a.code === code);
        if (!ac) return { ok: false, error: "We could not find this activation code. Check the card inside your packaging." };
        if (ac.redeemed) return { ok: false, error: "This activation code has already been redeemed." };
        const userId = s.session.userId;
        if (!userId) return { ok: false, error: "Sign in to claim this QROOK." };
        set((st) => ({
          activationCodes: st.activationCodes.map((a) =>
            a.code === code ? { ...a, redeemed: true, redeemedBy: userId, redeemedAt: new Date().toISOString() } : a
          ),
          garments: st.garments.map((g) =>
            g.id === ac.garmentId ? { ...g, ownerType: "user", ownerId: userId, status: "unconfigured", identityId: null } : g
          ),
        }));
        return { ok: true, garment: get().garments.find((g) => g.id === ac.garmentId)! };
      },

      createTransfer: (garmentId, toEmail) => {
        const id = uid("tr");
        const from = get().session.userId!;
        set((s) => ({
          transfers: [...s.transfers, { id, garmentId, fromUserId: from, toEmail: toEmail.trim().toLowerCase(), status: "pending", createdAt: new Date().toISOString() }],
        }));
        return id;
      },
      acceptTransfer: (transferId) => {
        const t = get().transfers.find((x) => x.id === transferId);
        if (!t) return;
        let recipient = get().users.find((u) => u.email === t.toEmail);
        if (!recipient) {
          const n = t.toEmail.split("@")[0].split(/[._-]/)[0];
          recipient = { id: uid("u"), email: t.toEmail, name: n.charAt(0).toUpperCase() + n.slice(1), role: "customer", workspaceIds: [], createdAt: new Date().toISOString() };
          set((s) => ({ users: [...s.users, recipient!] }));
        }
        const rid = recipient.id;
        set((s) => ({
          transfers: s.transfers.map((x) => (x.id === transferId ? { ...x, status: "accepted" } : x)),
          garments: s.garments.map((g) =>
            g.id === t.garmentId ? { ...g, ownerType: "user", ownerId: rid, identityId: null, status: "unconfigured", visits: 0, clicks: 0 } : g
          ),
        }));
      },
      cancelTransfer: (transferId) =>
        set((s) => ({ transfers: s.transfers.map((x) => (x.id === transferId ? { ...x, status: "cancelled" } : x)) })),

      addInquiry: (i) => {
        const inq: Inquiry = { ...i, id: uid("inq"), createdAt: new Date().toISOString(), status: "new" };
        set((s) => ({ inquiries: [inq, ...s.inquiries] }));
        return inq;
      },
      setInquiryStatus: (id, status) => set((s) => ({ inquiries: s.inquiries.map((i) => (i.id === id ? { ...i, status } : i)) })),
      setCollectionPaused: (id, paused) =>
        set((s) => ({
          collections: s.collections.map((c) => (c.id === id ? { ...c, paused } : c)),
          garments: s.garments.map((g) =>
            g.collectionId === id ? { ...g, status: paused ? "paused" : g.identityId ? "active" : "unconfigured" } : g
          ),
        })),
      setCollectionIdentity: (collectionId, identityId) =>
        set((s) => ({
          collections: s.collections.map((c) => (c.id === collectionId ? { ...c, identityId } : c)),
          garments: s.garments.map((g) =>
            g.collectionId === collectionId && g.identityId && g.managedBy !== "employee" ? { ...g, identityId } : g
          ),
        })),
      assignMember: (garmentId, memberId, managedBy) =>
        set((s) => {
          const member = s.members.find((m) => m.id === memberId);
          return {
            garments: s.garments.map((g) => {
              if (g.id !== garmentId) return g;
              const col = s.collections.find((c) => c.id === g.collectionId);
              const identityId = managedBy === "employee" && member?.identityId ? member.identityId : col?.identityId ?? g.identityId;
              return { ...g, memberId: memberId ?? undefined, managedBy, identityId: memberId ? identityId : g.identityId, status: memberId && identityId ? (g.status === "paused" ? "paused" : "active") : g.status };
            }),
          };
        }),
      releaseToPersonal: (garmentId, email) => {
        const e = email.trim().toLowerCase();
        let user = get().users.find((u) => u.email === e);
        if (!user) {
          const n = e.split("@")[0];
          user = { id: uid("u"), email: e, name: n.charAt(0).toUpperCase() + n.slice(1), role: "customer", workspaceIds: [], createdAt: new Date().toISOString() };
          set((s) => ({ users: [...s.users, user!] }));
        }
        const uidv = user.id;
        set((s) => ({
          garments: s.garments.map((g) =>
            g.id === garmentId ? { ...g, ownerType: "user", ownerId: uidv, identityId: null, status: "unconfigured", collectionId: undefined, memberId: undefined, managedBy: undefined } : g
          ),
        }));
      },

      addReport: (code, reason, detail) => {
        const g = get().garments.find((x) => x.code === code);
        if (!g?.identityId) return;
        set((s) => ({
          reports: [{ id: uid("rep"), garmentCode: code, identityId: g.identityId!, reason, detail, createdAt: new Date().toISOString(), status: "open" }, ...s.reports],
        }));
      },
      moderate: (reportId, action, note) => {
        const r = get().reports.find((x) => x.id === reportId);
        if (!r) return;
        set((s) => ({
          reports: s.reports.map((x) => (x.id === reportId ? { ...x, status: action, decisionNote: note } : x)),
          identities: s.identities.map((i) =>
            i.id === r.identityId
              ? action === "disabled"
                ? { ...i, moderation: "disabled", moderationReason: note || r.reason }
                : action === "restored"
                  ? { ...i, moderation: undefined, moderationReason: undefined }
                  : i
              : i
          ),
        }));
      },

      reset: () =>
        set({
          ...createSeed(),
          session: { userId: null, workspaceId: null },
          bag: [],
          wishlist: [],
          newsletter: [],
          bagOpen: false,
          quickView: null,
        }),
    }),
    {
      name: "qrook-prototype-v1",
      // Never write to storage before the persisted state has been loaded,
      // otherwise an early set() would overwrite saved prototype data with the seed.
      storage: createJSONStorage(() => ({
        getItem: (k: string) => localStorage.getItem(k),
        setItem: (k: string, v: string) => {
          if (useStore.getState().hydrated) localStorage.setItem(k, v);
        },
        removeItem: (k: string) => localStorage.removeItem(k),
      })),
      skipHydration: true,
      partialize: (s) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { hydrated, toasts, bagOpen, quickView, ...rest } = s;
        return Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v !== "function"));
      },
      onRehydrateStorage: () => () => {
        useStore.setState({ hydrated: true });
      },
    }
  )
);

/* ---------- selectors ---------- */

export const useUser = () =>
  useStore((s) => (s.session.userId ? s.users.find((u) => u.id === s.session.userId) ?? null : null));

export const isDemoEmail = (e: string) => e === DEMO_EMAIL;
export { PENDING_OWNER };

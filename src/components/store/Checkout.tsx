"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Lock, CreditCard, Smartphone, Wallet } from "lucide-react";
import { useStore, bagTotals, useUser } from "@/lib/store";
import { SHIPPING_OPTIONS, getProduct } from "@/lib/catalog";
import { Garment } from "@/components/brand/Garment";
import { Field, PrototypeNote, Spinner } from "@/components/ui/bits";
import { EASE_IN_OUT, EASE_OUT } from "@/components/ui/motion";
import { cn, eur } from "@/lib/utils";
import { unitSummary } from "./bagUtils";
import type { Order } from "@/lib/types";

const STEPS = ["Contact", "Delivery", "Shipping", "Payment", "Review"] as const;
const COUNTRIES = ["Serbia", "Austria", "Belgium", "Croatia", "Denmark", "France", "Germany", "Greece", "Italy", "Netherlands", "Norway", "Portugal", "Slovenia", "Spain", "Sweden", "Switzerland", "United Kingdom", "United States"];
const PAYMENTS = [
  { id: "card", label: "Card", icon: CreditCard, note: "Demo card ending 4242" },
  { id: "wallet", label: "Apple Pay / Google Pay", icon: Smartphone, note: "Demo wallet" },
  { id: "paypal", label: "PayPal", icon: Wallet, note: "Demo account" },
];

export function Checkout() {
  const router = useRouter();
  const bag = useStore((s) => s.bag);
  const hydrated = useStore((s) => s.hydrated);
  const placeOrder = useStore((s) => s.placeOrder);
  const user = useUser();
  const t = bagTotals(bag);
  const [step, setStep] = useState(0);
  const [email, setEmail] = useState("");
  const [d, setD] = useState<Order["delivery"]>({ firstName: "", lastName: "", country: "Serbia", city: "", postal: "", street: "", apartment: "" });
  const [ship, setShip] = useState(SHIPPING_OPTIONS[0].id);
  const [pay, setPay] = useState(PAYMENTS[0].id);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (user && !email) setEmail(user.email);
  }, [user, email]);

  const shipping = SHIPPING_OPTIONS.find((s) => s.id === ship)!;
  const total = t.total + shipping.price;

  const validate = () => {
    const e: Record<string, string> = {};
    if (step === 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = "Enter a valid email address.";
    if (step === 1) {
      if (!d.firstName.trim()) e.firstName = "Required";
      if (!d.lastName.trim()) e.lastName = "Required";
      if (!d.city.trim()) e.city = "Required";
      if (!/^[A-Za-z0-9 -]{3,10}$/.test(d.postal.trim())) e.postal = "Enter a valid postal code";
      if (d.street.trim().length < 4) e.street = "Enter your street address";
    }
    setErrors(e);
    return !Object.keys(e).length;
  };

  const next = () => validate() && setStep((s) => Math.min(4, s + 1));

  const place = () => {
    setPlacing(true);
    setTimeout(() => {
      const { order, codes } = placeOrder({ email, delivery: d, shipping: { id: shipping.id, label: shipping.label, price: shipping.price, eta: shipping.eta }, payment: `${PAYMENTS.find((p) => p.id === pay)!.label} (demo)` });
      sessionStorage.setItem(`qrook-codes-${order.id}`, JSON.stringify(codes));
      router.push(`/order/success?id=${order.id}`);
    }, 1400);
  };

  if (hydrated && bag.length === 0 && !placing)
    return (
      <div className="wrap flex min-h-[70dvh] flex-col items-center justify-center pt-24 text-center">
        <h1 className="display text-5xl">Nothing to check out.</h1>
        <p className="mt-3 text-silver">Your bag is empty.</p>
        <Link href="/shop" className="btn btn-primary mt-8">Explore the collection</Link>
      </div>
    );

  const summary: Record<number, string> = {
    0: email,
    1: [d.firstName && `${d.firstName} ${d.lastName}`, d.street, d.postal && `${d.postal} ${d.city}`, d.country].filter(Boolean).join(", "),
    2: `${shipping.label} · ${shipping.eta} · ${eur(shipping.price)}`,
    3: PAYMENTS.find((p) => p.id === pay)!.label + " (demo)",
  };

  return (
    <div className="wrap pb-24 pt-28 md:pt-36">
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div>
          <p className="eyebrow flex items-center gap-2"><Lock size={11} /> Checkout · Guest</p>
          <h1 className="display mt-4 text-5xl">Checkout</h1>
          <ol className="mt-10 border-t border-[#1f1f1f]">
            {STEPS.map((label, i) => (
              <li key={label} className="border-b border-[#1f1f1f]">
                <div className="flex items-center justify-between py-5">
                  <p className={cn("flex items-center gap-3 text-[11px] uppercase tracking-[0.22em]", i === step ? "text-ivory" : i < step ? "text-silver" : "text-muted")}>
                    <span className={cn("grid h-6 w-6 place-items-center rounded-full border text-[10px]", i < step ? "border-champagne text-champagne" : i === step ? "border-ivory" : "border-[#333]")}>
                      {i < step ? <Check size={11} /> : i + 1}
                    </span>
                    {label}
                  </p>
                  {i < step && (
                    <button onClick={() => setStep(i)} className="text-[11px] uppercase tracking-[0.18em] text-silver underline-offset-4 hover:text-ivory hover:underline">
                      Edit
                    </button>
                  )}
                </div>
                {i < step && summary[i] && <p className="-mt-2 truncate pb-5 pl-9 text-[13px] text-silver">{summary[i]}</p>}
                <AnimatePresence initial={false}>
                  {i === step && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE_IN_OUT }} className="overflow-hidden">
                      <div className="pb-8 pl-0 sm:pl-9">
                        {i === 0 && (
                          <div className="max-w-md">
                            <Field label="Email address" id="em" error={errors.email} hint="For your order confirmation and to claim your garments.">
                              <input id="em" type="email" autoComplete="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                            </Field>
                            {!user && (
                              <p className="mt-4 text-[12px] text-muted">
                                Returning customer? <Link href="/login?next=/checkout" className="text-silver underline underline-offset-4">Sign in</Link> (optional)
                              </p>
                            )}
                          </div>
                        )}
                        {i === 1 && (
                          <div className="grid max-w-xl gap-6 sm:grid-cols-2">
                            <Field label="First name" id="fn" error={errors.firstName}><input id="fn" autoComplete="given-name" className="field" value={d.firstName} onChange={(e) => setD({ ...d, firstName: e.target.value })} /></Field>
                            <Field label="Last name" id="ln" error={errors.lastName}><input id="ln" autoComplete="family-name" className="field" value={d.lastName} onChange={(e) => setD({ ...d, lastName: e.target.value })} /></Field>
                            <Field label="Country" id="co">
                              <select id="co" className="field [&>option]:bg-[#111]" value={d.country} onChange={(e) => setD({ ...d, country: e.target.value })}>
                                {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
                              </select>
                            </Field>
                            <Field label="City" id="ci" error={errors.city}><input id="ci" autoComplete="address-level2" className="field" value={d.city} onChange={(e) => setD({ ...d, city: e.target.value })} /></Field>
                            <Field label="Postal code" id="pc" error={errors.postal}><input id="pc" autoComplete="postal-code" className="field" value={d.postal} onChange={(e) => setD({ ...d, postal: e.target.value })} /></Field>
                            <Field label="Street address" id="st" error={errors.street}><input id="st" autoComplete="address-line1" className="field" value={d.street} onChange={(e) => setD({ ...d, street: e.target.value })} /></Field>
                            <div className="sm:col-span-2">
                              <Field label="Apartment, floor, notes (optional)" id="ap"><input id="ap" autoComplete="address-line2" className="field" value={d.apartment} onChange={(e) => setD({ ...d, apartment: e.target.value })} /></Field>
                            </div>
                          </div>
                        )}
                        {i === 2 && (
                          <div className="grid max-w-xl gap-2" role="radiogroup" aria-label="Shipping method">
                            {SHIPPING_OPTIONS.map((o) => (
                              <button key={o.id} role="radio" aria-checked={ship === o.id} onClick={() => setShip(o.id)} className={cn("flex items-center justify-between border p-4 text-left transition-colors", ship === o.id ? "border-ivory" : "border-[#2a2a2a] hover:border-[#555]")}>
                                <span>
                                  <span className="block text-[14px]">{o.label}</span>
                                  <span className="block text-[12px] text-muted">{o.eta} · {o.note}</span>
                                </span>
                                <span className="tabular text-[14px]">{eur(o.price)}</span>
                              </button>
                            ))}
                            <p className="mt-2 text-[12px] text-muted">Personalized garments enter production within 1–2 business days before shipping.</p>
                          </div>
                        )}
                        {i === 3 && (
                          <div className="max-w-xl">
                            <PrototypeNote className="mb-5">Simulated payment. No card details are requested, collected or stored.</PrototypeNote>
                            <div className="grid gap-2" role="radiogroup" aria-label="Payment method">
                              {PAYMENTS.map((o) => (
                                <button key={o.id} role="radio" aria-checked={pay === o.id} onClick={() => setPay(o.id)} className={cn("flex items-center gap-4 border p-4 text-left transition-colors", pay === o.id ? "border-ivory" : "border-[#2a2a2a] hover:border-[#555]")}>
                                  <o.icon size={17} strokeWidth={1.3} className="text-silver" />
                                  <span>
                                    <span className="block text-[14px]">{o.label}</span>
                                    <span className="block font-mono text-[11px] text-muted">{o.note}</span>
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                        {i === 4 && (
                          <div className="max-w-xl space-y-5 text-[13px]">
                            <ul className="divide-y divide-[#1c1c1c] border-y border-[#1c1c1c]">
                              {bag.flatMap((b) =>
                                b.units.map((u, k) => {
                                  const p = getProduct(b.productSlug)!;
                                  const s = unitSummary(u, bag);
                                  return (
                                    <li key={b.id + k} className="flex items-center gap-4 py-3">
                                      <div className="w-12 shrink-0"><Garment product={p} view="back" className="w-full" /></div>
                                      <div className="min-w-0 flex-1">
                                        <p>{p.name} · {b.size}</p>
                                        <p className="truncate text-muted">{s.ownership} · {s.identity}{u.gift?.message ? ` · “${u.gift.message}”` : ""}</p>
                                      </div>
                                      <span className="tabular">{eur(p.price)}</span>
                                    </li>
                                  );
                                })
                              )}
                            </ul>
                            <dl className="grid grid-cols-[110px_1fr] gap-y-2">
                              <dt className="text-muted">Contact</dt><dd>{email}</dd>
                              <dt className="text-muted">Deliver to</dt><dd>{summary[1]}</dd>
                              <dt className="text-muted">Shipping</dt><dd>{summary[2]}</dd>
                              <dt className="text-muted">Payment</dt><dd>{summary[3]}</dd>
                            </dl>
                            <button className="btn btn-primary h-14 w-full" disabled={placing} onClick={place}>
                              {placing ? <><Spinner /> Confirming demo payment</> : `Confirm demo payment · ${eur(total)}`}
                            </button>
                            <p className="text-center text-[11px] text-muted">By placing this order you accept the prototype terms. No real transaction occurs.</p>
                          </div>
                        )}
                        {i < 4 && (
                          <button className="btn btn-primary mt-8" onClick={next}>
                            Continue
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            ))}
          </ol>
        </div>
        <aside className="h-max lg:sticky lg:top-28">
          <div className="panel p-6">
            <p className="eyebrow mb-5">Order summary</p>
            <ul className="space-y-3">
              {bag.map((b) => {
                const p = getProduct(b.productSlug)!;
                return (
                  <li key={b.id} className="flex items-center gap-3 text-[13px]">
                    <div className="relative w-12 shrink-0">
                      <Garment product={p} view="front" className="w-full" />
                      <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-ivory px-1 text-[9px] text-obsidian">{b.qty}</span>
                    </div>
                    <span className="flex-1">{p.name} · {b.size}</span>
                    <span className="tabular">{eur(p.price * b.qty)}</span>
                  </li>
                );
              })}
            </ul>
            <dl className="mt-6 space-y-2 border-t border-[#222] pt-4 text-[13px]">
              <div className="flex justify-between"><dt className="text-silver">Subtotal</dt><dd className="tabular">{eur(t.subtotal)}</dd></div>
              {t.bundle && <div className="flex justify-between text-champagne"><dt>{t.bundle.label}</dt><dd className="tabular">−{eur(t.discount)}</dd></div>}
              {t.giftWrap > 0 && <div className="flex justify-between"><dt className="text-silver">Gift presentation</dt><dd className="tabular">{eur(t.giftWrap)}</dd></div>}
              <div className="flex justify-between"><dt className="text-silver">Shipping</dt><dd className="tabular">{step >= 2 ? eur(shipping.price) : "—"}</dd></div>
              <div className="flex justify-between border-t border-[#222] pt-3 text-[15px]"><dt>Total</dt><dd className="tabular">{eur(step >= 2 ? total : t.total)}</dd></div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}

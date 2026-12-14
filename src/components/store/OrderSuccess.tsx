"use client";

import { useShallow } from "zustand/react/shallow";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Mail, Check, Gift } from "lucide-react";
import { useStore } from "@/lib/store";
import { getProduct } from "@/lib/catalog";
import { Garment } from "@/components/brand/Garment";
import { QSymbol } from "@/components/brand/Symbol";
import { PrototypeNote, RevealText, Spinner } from "@/components/ui/bits";
import { EASE_OUT } from "@/components/ui/motion";
import { eur } from "@/lib/utils";

export function OrderSuccess() {
  const id = useSearchParams().get("id");
  const order = useStore((s) => s.orders.find((o) => o.id === id));
  const garments = useStore(useShallow((s) => s.garments.filter((g) => g.orderId === id)));
  const allCodes = useStore((s) => s.activationCodes);
  const hydrated = useStore((s) => s.hydrated);
  const verify = useStore((s) => s.verifyOrder);
  const [codes, setCodes] = useState<{ code: string; garmentId: string }[]>([]);
  const [linkState, setLinkState] = useState<"idle" | "sending" | "sent" | "verifying">("idle");

  useEffect(() => {
    if (!id) return;
    const raw = sessionStorage.getItem(`qrook-codes-${id}`);
    if (raw) setCodes(JSON.parse(raw));
    else setCodes(allCodes.filter((c) => garments.some((g) => g.id === c.garmentId)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, hydrated]);

  if (!hydrated) return <div className="min-h-dvh" />;
  if (!order)
    return (
      <div className="wrap flex min-h-[70dvh] flex-col items-center justify-center pt-24 text-center">
        <h1 className="display text-5xl">Order not found.</h1>
        <Link href="/shop" className="btn btn-primary mt-8">Continue shopping</Link>
      </div>
    );

  const personal = order.lines.filter((l) => l.ownership === "personal").length;
  const gifts = order.lines.filter((l) => l.ownership === "gift").length;

  return (
    <div className="pb-24 pt-28 md:pt-36">
      <section className="wrap text-center">
        <motion.div initial={{ opacity: 0, scale: 0.9, filter: "blur(6px)" }} animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }} transition={{ duration: 1, ease: EASE_OUT }} className="flex justify-center">
          <QSymbol size={44} />
        </motion.div>
        <h1 className="display mt-10 text-6xl md:text-8xl">
          <RevealText lines={["Welcome to QROOK."]} delay={0.2} />
        </h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.8 }} className="mx-auto mt-6 max-w-lg text-[15px] text-silver">
          Order <span className="font-mono text-ivory">{order.number}</span> is confirmed. A confirmation would be sent to {order.email}.
        </motion.p>
      </section>

      <section className="wrap mt-16 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <p className="eyebrow mb-4">{garments.length} {garments.length === 1 ? "garment" : "garments"} · each with a permanent identity</p>
          <ul className="divide-y divide-[#1c1c1c] border-y border-[#1c1c1c]">
            {order.lines.map((l, i) => {
              const p = getProduct(l.productSlug)!;
              const g = garments.find((x) => x.id === l.garmentId);
              const code = codes.find((c) => c.garmentId === l.garmentId);
              return (
                <motion.li key={l.garmentId} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 + i * 0.06, duration: 0.6, ease: EASE_OUT }} className="grid grid-cols-[72px_1fr] gap-4 py-4 sm:grid-cols-[72px_1fr_auto]">
                  <Garment product={p} view="back" seed={g?.code} className="w-full" />
                  <div className="text-[13px]">
                    <p className="text-[14px]">{p.name} · {l.size}</p>
                    <p className="mt-1 font-mono text-[11px] text-silver">{g?.serial}</p>
                    <p className="font-mono text-[11px] text-muted">qrook.com/s/{g?.code}</p>
                    <p className="mt-1 text-silver">{l.ownership === "gift" ? `Gift for ${l.giftRecipient || "recipient"} · ${l.presentation}` : l.identityLabel}</p>
                  </div>
                  {code && (
                    <div className="col-span-2 border border-dashed border-champagne/40 p-3 sm:col-span-1 sm:w-48">
                      <p className="flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.2em] text-champagne"><Gift size={11} /> Activation card</p>
                      <p className="mt-1 font-mono text-[13px]">{code.code}</p>
                      <p className="mt-1 text-[10.5px] text-muted">Shown for the prototype only. Printed inside the packaging.</p>
                    </div>
                  )}
                </motion.li>
              );
            })}
          </ul>
          {gifts > 0 && (
            <PrototypeNote className="mt-6">
              Gift garments are not added to your wardrobe. Each recipient claims theirs at <Link href="/activate" className="underline underline-offset-2">/activate</Link> using the private code from the card.
            </PrototypeNote>
          )}
        </div>

        <aside className="h-max space-y-4">
          {personal > 0 && (
            <div className="panel p-6">
              <AnimatePresence mode="wait" initial={false}>
                {order.verified ? (
                  <motion.div key="ok" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE_OUT }}>
                    <p className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-ok"><Check size={13} /> Garments claimed</p>
                    <p className="mt-3 text-[14px] text-silver">{personal} personal {personal === 1 ? "garment is" : "garments are"} now in your wardrobe at My QROOK.</p>
                    <Link href="/account/wardrobe" className="btn btn-primary mt-5 w-full">Access My QROOK</Link>
                  </motion.div>
                ) : (
                  <motion.div key="verify" exit={{ opacity: 0 }}>
                    <p className="eyebrow">Claim your garments</p>
                    <p className="mt-3 text-[14px] leading-relaxed text-silver">Verify {order.email} to add {personal} personal {personal === 1 ? "garment" : "garments"} to My QROOK. No password needed.</p>
                    {linkState === "idle" && (
                      <button className="btn btn-primary mt-5 w-full" onClick={() => { setLinkState("sending"); setTimeout(() => setLinkState("sent"), 900); }}>
                        <Mail size={14} /> Send magic link
                      </button>
                    )}
                    {linkState === "sending" && <p className="mt-5 flex items-center gap-2 text-[13px] text-silver"><Spinner /> Sending…</p>}
                    {(linkState === "sent" || linkState === "verifying") && (
                      <div className="mt-5 border border-[#2a2a2a] p-4">
                        <p className="text-[13px]">Link sent to {order.email}.</p>
                        <p className="mt-1 text-[11px] text-muted">Prototype: no email is delivered. Use the demo action below.</p>
                        <button
                          className="btn btn-ghost btn-sm mt-4 w-full border-champagne/60 text-champagne"
                          onClick={() => {
                            setLinkState("verifying");
                            setTimeout(() => verify(order.id), 800);
                          }}
                        >
                          {linkState === "verifying" ? <Spinner /> : "Demo · Complete verification"}
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
          <div className="panel p-6 text-[13px]">
            <p className="eyebrow mb-4">Summary</p>
            <dl className="space-y-2">
              <div className="flex justify-between"><dt className="text-silver">Subtotal</dt><dd className="tabular">{eur(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between text-champagne"><dt>{order.discountLabel}</dt><dd className="tabular">−{eur(order.discount)}</dd></div>}
              {order.giftWrap > 0 && <div className="flex justify-between"><dt className="text-silver">Gift presentation</dt><dd className="tabular">{eur(order.giftWrap)}</dd></div>}
              <div className="flex justify-between"><dt className="text-silver">{order.shipping.label}</dt><dd className="tabular">{eur(order.shipping.price)}</dd></div>
              <div className="flex justify-between border-t border-[#222] pt-2 text-[15px]"><dt>Total</dt><dd className="tabular">{eur(order.total)}</dd></div>
            </dl>
            <p className="mt-4 text-silver">{order.delivery.street}, {order.delivery.postal} {order.delivery.city}, {order.delivery.country}</p>
          </div>
          <div className="grid gap-2">
            <Link href={order.verified ? `/account/orders/${order.id}` : `/login?next=/account/orders/${order.id}&email=${encodeURIComponent(order.email)}`} className="btn btn-ghost">View order</Link>
            <Link href="/shop" className="btn btn-quiet justify-center py-3">Continue shopping</Link>
          </div>
        </aside>
      </section>
    </div>
  );
}

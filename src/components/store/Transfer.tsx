"use client";

import { useShallow } from "zustand/react/shallow";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ArrowLeft } from "lucide-react";
import { useStore, useUser } from "@/lib/store";
import { getProduct } from "@/lib/catalog";
import { Garment } from "@/components/brand/Garment";
import { Field, PrototypeNote, Spinner, EmptyState } from "@/components/ui/bits";
import { EASE_OUT } from "@/components/ui/motion";
import { cn } from "@/lib/utils";

type Step = "select" | "email" | "review" | "pending" | "accepted";

export function Transfer() {
  const sp = useSearchParams();
  const user = useUser();
  const hydrated = useStore((s) => s.hydrated);
  const garments = useStore(useShallow((s) => s.garments.filter((g) => user && g.ownerId === user.id && g.ownerType === "user")));
  const identities = useStore((s) => s.identities);
  const createTransfer = useStore((s) => s.createTransfer);
  const acceptTransfer = useStore((s) => s.acceptTransfer);
  const cancelTransfer = useStore((s) => s.cancelTransfer);
  const [gid, setGid] = useState<string | null>(sp.get("garment"));
  const [step, setStep] = useState<Step>(sp.get("garment") ? "email" : "select");
  const [email, setEmail] = useState("");
  const [err, setErr] = useState("");
  const [tid, setTid] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [snapshot, setSnapshot] = useState<{ name: string; code: string; serial: string } | null>(null);

  if (!hydrated) return <div className="min-h-dvh" />;
  if (!user)
    return (
      <div className="wrap flex min-h-[70dvh] flex-col items-center justify-center pt-24 text-center">
        <h1 className="display text-5xl">Sign in to transfer a garment.</h1>
        <Link href="/login?next=/transfer" className="btn btn-primary mt-8">Sign in</Link>
      </div>
    );

  const g = garments.find((x) => x.id === gid) ?? null;
  const p = g ? getProduct(g.productSlug)! : null;
  const ident = g?.identityId ? identities.find((i) => i.id === g.identityId) : null;
  const order: Step[] = ["select", "email", "review", "pending", "accepted"];

  return (
    <div className="wrap max-w-3xl pb-24 pt-28 md:pt-36">
      <Link href="/account/wardrobe" className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-silver hover:text-ivory"><ArrowLeft size={13} /> My Wardrobe</Link>
      <p className="eyebrow mt-10">Ownership transfer</p>
      <h1 className="display mt-4 text-5xl">Pass it on.</h1>
      <p className="mt-3 max-w-lg text-[14px] text-silver">Transfer a garment to someone new. Its permanent public code never changes. Your identity is disconnected and the new owner starts fresh.</p>
      <div className="mt-8 flex gap-2" aria-hidden>
        {order.slice(0, 4).map((s, i) => (
          <span key={s} className={cn("h-[2px] flex-1 transition-colors duration-500", order.indexOf(step) >= i ? "bg-ivory" : "bg-[#222]")} />
        ))}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step} initial={{ opacity: 0, y: 10, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3, ease: EASE_OUT }} className="mt-10">
          {step === "select" &&
            (garments.length === 0 ? (
              <EmptyState title="No garments to transfer." body="Garments you own appear here." />
            ) : (
              <div>
                <p className="label">Select garment</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {garments.map((x) => {
                    const xp = getProduct(x.productSlug)!;
                    return (
                      <button key={x.id} onClick={() => setGid(x.id)} className={cn("flex items-center gap-4 border p-3 text-left transition-colors", gid === x.id ? "border-ivory" : "border-[#252525] hover:border-[#555]")}>
                        <div className="w-14"><Garment product={xp} view="back" seed={x.code} className="w-full" /></div>
                        <div className="text-[13px]">
                          <p>{xp.name} · {x.size}</p>
                          <p className="font-mono text-[11px] text-muted">{x.serial}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <button className="btn btn-primary mt-8" disabled={!gid} onClick={() => setStep("email")}>Continue</button>
              </div>
            ))}
          {step === "email" && g && p && (
            <div className="max-w-md">
              <div className="mb-8 flex items-center gap-4 border border-[#1f1f1f] p-3">
                <div className="w-14"><Garment product={p} view="back" seed={g.code} className="w-full" /></div>
                <div className="text-[13px]"><p>{p.name} · {g.size}</p><p className="font-mono text-[11px] text-muted">{g.serial}</p></div>
              </div>
              <Field label="Recipient's email" id="re" error={err}>
                <input id="re" type="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />
              </Field>
              <div className="mt-8 flex items-center justify-between">
                <button onClick={() => setStep("select")} className="text-[11px] uppercase tracking-[0.2em] text-silver hover:text-ivory">Back</button>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return setErr("Enter a valid email address.");
                    if (email.trim().toLowerCase() === user.email) return setErr("You already own this garment.");
                    setErr("");
                    setStep("review");
                  }}
                >
                  Review transfer
                </button>
              </div>
            </div>
          )}
          {step === "review" && g && p && (
            <div className="max-w-lg">
              <dl className="grid grid-cols-[140px_1fr] gap-y-3 border-y border-[#1f1f1f] py-5 text-[13px]">
                <dt className="text-muted">Garment</dt><dd>{p.name} · {g.size}</dd>
                <dt className="text-muted">Serial</dt><dd className="font-mono">{g.serial}</dd>
                <dt className="text-muted">Public code</dt><dd className="font-mono">qrook.com/s/{g.code} · unchanged</dd>
                <dt className="text-muted">From</dt><dd>{user.email}</dd>
                <dt className="text-muted">To</dt><dd>{email}</dd>
                <dt className="text-muted">Your identity</dt><dd>{ident ? `${ident.name} will be disconnected` : "None connected"}</dd>
                <dt className="text-muted">After transfer</dt><dd>Garment becomes unconfigured until the new owner personalizes it. Analytics reset for the new owner.</dd>
              </dl>
              <div className="mt-8 flex items-center justify-between">
                <button onClick={() => setStep("email")} className="text-[11px] uppercase tracking-[0.2em] text-silver hover:text-ivory">Back</button>
                <button
                  className="btn btn-primary"
                  disabled={busy}
                  onClick={() => {
                    setBusy(true);
                    setTimeout(() => {
                      setSnapshot({ name: p.name, code: g.code, serial: g.serial });
                      setTid(createTransfer(g.id, email));
                      setBusy(false);
                      setStep("pending");
                    }, 700);
                  }}
                >
                  {busy ? <Spinner /> : "Confirm transfer"}
                </button>
              </div>
            </div>
          )}
          {step === "pending" && (
            <div className="max-w-lg">
              <p className="display text-3xl">Invitation sent to {email}.</p>
              <p className="mt-3 text-[14px] text-silver">The garment stays yours until the recipient accepts. You can cancel at any time before then.</p>
              <div className="mt-8 border border-[#2a2a2a] p-5">
                <PrototypeNote>No email is delivered. Simulate the recipient accepting below.</PrototypeNote>
                <button
                  className="btn btn-ghost mt-4 w-full border-champagne/60 text-champagne"
                  disabled={busy}
                  onClick={() => {
                    setBusy(true);
                    setTimeout(() => {
                      acceptTransfer(tid!);
                      setBusy(false);
                      setStep("accepted");
                    }, 900);
                  }}
                >
                  {busy ? <Spinner /> : "Demo · Recipient accepts"}
                </button>
              </div>
              <button onClick={() => { cancelTransfer(tid!); setStep("review"); }} className="mt-4 text-[12px] text-muted underline-offset-4 hover:text-ivory hover:underline">Cancel transfer</button>
            </div>
          )}
          {step === "accepted" && snapshot && (
            <div className="max-w-lg">
              <span className="grid h-9 w-9 place-items-center rounded-full border border-champagne text-champagne"><Check size={15} /></span>
              <p className="display mt-6 text-4xl">Transfer complete.</p>
              <p className="mt-3 text-[14px] text-silver">
                {snapshot.name} ({snapshot.serial}) now belongs to {email}. It has been removed from your wardrobe and disconnected from your identity. Its public page shows “A new identity awaits” until the new owner personalizes it.
              </p>
              <div className="mt-8 grid gap-2 sm:grid-cols-2">
                <Link href={`/s/${snapshot.code}`} className="btn btn-ghost">View public page</Link>
                <Link href="/account/wardrobe" className="btn btn-primary">Back to wardrobe</Link>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

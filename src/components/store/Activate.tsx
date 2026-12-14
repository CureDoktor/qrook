"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Copy } from "lucide-react";
import { useStore, useUser } from "@/lib/store";
import { SAMPLE_ACTIVATION_CODES } from "@/lib/seed";
import { getProduct } from "@/lib/catalog";
import { Garment } from "@/components/brand/Garment";
import { QSymbol } from "@/components/brand/Symbol";
import { Field, PrototypeNote, Spinner } from "@/components/ui/bits";
import { EASE_OUT } from "@/components/ui/motion";
import { MagicLinkForm } from "./Login";
import type { Garment as G } from "@/lib/types";

export function Activate() {
  const user = useUser();
  const login = useStore((s) => s.login);
  const redeem = useStore((s) => s.redeemActivation);
  const codes = useStore((s) => s.activationCodes);
  const [code, setCode] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<G | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = code.trim().toUpperCase();
    if (!/^QRK-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(v)) return setErr("Codes look like QRK-XXXX-XXXX.");
    setErr("");
    setBusy(true);
    setTimeout(() => {
      const r = redeem(v);
      setBusy(false);
      if (r.ok) setDone(r.garment);
      else setErr(r.error);
    }, 1000);
  };

  const p = done ? getProduct(done.productSlug)! : null;

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative flex items-center justify-center overflow-hidden bg-[#0b0b0b] px-6 pb-16 pt-28 lg:pt-16">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,#1d1a16,transparent_65%)]" />
        <motion.div initial={{ opacity: 0, y: 20, rotate: -2 }} animate={{ opacity: 1, y: 0, rotate: -3 }} transition={{ duration: 1, ease: EASE_OUT }} className="relative w-full max-w-[360px] bg-[#111] p-8 shadow-[0_40px_90px_rgba(0,0,0,.7)] ring-1 ring-[#262626]">
          <QSymbol size={18} color="#B9A17A" />
          <p className="display mt-14 text-5xl leading-[0.95]">This one is yours.</p>
          <p className="mt-3 text-[11px] uppercase tracking-[0.26em] text-silver">Claim your identity.</p>
          <div className="mt-14 flex items-end justify-between">
            <p className="font-mono text-[12px] text-muted">QRK-••••-••••</p>
            <p className="text-[9px] uppercase tracking-[0.2em] text-muted">Private · single use</p>
          </div>
        </motion.div>
      </div>
      <div className="flex items-center justify-center px-6 pb-16 pt-16 lg:pt-28">
        <div className="w-full max-w-md">
          <AnimatePresence mode="wait" initial={false}>
            {done && p ? (
              <motion.div key="done" initial={{ opacity: 0, y: 10, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.45, ease: EASE_OUT }}>
                <p className="eyebrow text-champagne">Activated</p>
                <h1 className="display mt-4 text-5xl">Welcome to QROOK.</h1>
                <div className="mt-8 flex items-center gap-5 border border-[#1f1f1f] p-4">
                  <div className="w-20"><Garment product={p} view="back" seed={done.code} className="w-full" /></div>
                  <div className="text-[13px]">
                    <p className="text-[15px]">{p.name} · {done.size}</p>
                    <p className="mt-1 font-mono text-[11px] text-silver">{done.serial}</p>
                    {done.giftMessage && <p className="mt-2 italic text-silver">“{done.giftMessage}”</p>}
                  </div>
                </div>
                <p className="mt-6 text-[14px] text-silver">The garment is now in your wardrobe. The activation code has been redeemed and cannot be used again. Its public code stays the same; only you decide where it leads.</p>
                <div className="mt-8 grid gap-2">
                  <Link href={`/account/wardrobe/${done.id}`} className="btn btn-primary">Create your identity</Link>
                  <Link href="/account/wardrobe" className="btn btn-ghost">Open My Wardrobe</Link>
                </div>
              </motion.div>
            ) : (
              <motion.div key="form" exit={{ opacity: 0, y: -8 }}>
                <p className="eyebrow">Activate a QROOK</p>
                <h1 className="display mt-4 text-5xl">Claim your garment.</h1>
                <p className="mt-3 text-[14px] text-silver">Enter the private code from the activation card inside your packaging. The QR code on the garment itself never grants ownership.</p>
                {!user ? (
                  <div className="mt-10">
                    <p className="mb-5 text-[13px] text-silver">First, confirm your email. Your garment will be added to this account.</p>
                    <MagicLinkForm cta="Continue with email" onDone={(e) => login(e)} />
                  </div>
                ) : (
                  <form onSubmit={submit} className="mt-10" noValidate>
                    <p className="mb-6 text-[12px] text-muted">Signed in as {user.email}</p>
                    <Field label="Activation code" id="ac" error={err}>
                      <input id="ac" className="field font-mono uppercase tracking-[0.16em]" value={code} onChange={(e) => setCode(e.target.value)} placeholder="QRK-XXXX-XXXX" autoCapitalize="characters" autoComplete="one-time-code" />
                    </Field>
                    <button className="btn btn-primary mt-6 w-full" disabled={busy}>
                      {busy ? <><Spinner /> Verifying</> : "Activate"}
                    </button>
                  </form>
                )}
                <div className="mt-10 border border-dashed border-[#333] p-4">
                  <PrototypeNote>Sample activation codes for testing</PrototypeNote>
                  <ul className="mt-3 space-y-2">
                    {SAMPLE_ACTIVATION_CODES.map((c) => {
                      const used = codes.find((x) => x.code === c)?.redeemed;
                      return (
                        <li key={c} className="flex items-center justify-between">
                          <span className={`font-mono text-[13px] ${used ? "text-muted line-through" : ""}`}>{c}</span>
                          {used ? (
                            <span className="text-[11px] text-muted">Redeemed</span>
                          ) : (
                            <button onClick={() => { setCode(c); setErr(""); }} className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-silver hover:text-ivory">
                              <Copy size={11} /> Use
                            </button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

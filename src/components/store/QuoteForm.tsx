"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { PRODUCTS } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { Field, PrototypeNote, Spinner, Swatch } from "@/components/ui/bits";
import { EASE_OUT } from "@/components/ui/motion";
import { cn } from "@/lib/utils";
import type { Inquiry } from "@/lib/types";

const USES = ["Team-building event", "Everyday company wear", "Conference or trade show", "Corporate gifting", "Hospitality uniforms", "Professional community", "Other"];
const EXPERIENCES = ["Company identity for all garments", "Individual employee identities", "Campaign destinations per collection", "Gift mode with private activation", "Not sure yet"];

export function QuoteForm() {
  const add = useStore((s) => s.addInquiry);
  const [f, setF] = useState({ company: "", contact: "", email: "", quantity: "50", variants: [] as string[], use: USES[0], experience: EXPERIENCES[0], branding: "", message: "" });
  const [e, setE] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Inquiry | null>(null);

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const er: Record<string, string> = {};
    if (!f.company.trim()) er.company = "Required";
    if (!f.contact.trim()) er.contact = "Required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) er.email = "Enter a valid business email.";
    else if (/@(gmail|yahoo|hotmail|outlook|icloud)\./i.test(f.email)) er.email = "Please use your business email address.";
    const q = Number(f.quantity);
    if (!Number.isFinite(q) || q < 10) er.quantity = "QROOK Teams starts at 10 garments.";
    if (!f.variants.length) er.variants = "Choose at least one variant.";
    setE(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    setTimeout(() => {
      setDone(add({ company: f.company, contact: f.contact, email: f.email, quantity: q, variants: f.variants, use: f.use, experience: f.experience, branding: f.branding || "None", message: f.message }));
      setBusy(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 1100);
  };

  return (
    <div className="wrap pb-28 pt-32 md:pt-44">
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.div key="done" initial={{ opacity: 0, y: 12, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.5, ease: EASE_OUT }} className="mx-auto max-w-2xl text-center">
            <span className="mx-auto grid h-10 w-10 place-items-center rounded-full border border-champagne text-champagne"><Check size={16} /></span>
            <h1 className="display mt-8 text-5xl md:text-6xl">Thank you, {done.contact.split(" ")[0]}.</h1>
            <p className="mt-5 text-[15px] text-silver">Your request for {done.quantity} garments for {done.company} has been received. A QROOK Teams advisor would contact {done.email} within two business days with a tailored proposal.</p>
            <p className="mt-6 font-mono text-[12px] text-muted">Reference {done.id.toUpperCase()}</p>
            <PrototypeNote className="mx-auto mt-8 max-w-md text-left">Stored locally and visible in QROOK Operations. No email or CRM integration.</PrototypeNote>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link href="/workspace/studio-north" className="btn btn-primary">Explore the demo workspace</Link>
              <Link href="/teams" className="btn btn-ghost">Back to Teams</Link>
            </div>
          </motion.div>
        ) : (
          <motion.div key="form" exit={{ opacity: 0 }} className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_1.4fr]">
            <div>
              <p className="eyebrow">QROOK Teams</p>
              <h1 className="display mt-4 text-5xl md:text-6xl">Request a quote.</h1>
              <p className="mt-5 max-w-sm text-[15px] text-silver">Tell us about your team. We will prepare a proposal with product options, personalization and timelines.</p>
              <ul className="mt-10 space-y-3 text-[13px] text-silver">
                <li>From 10 garments</li>
                <li>Mixed men&apos;s and women&apos;s variants</li>
                <li>Bulk personalization and team management</li>
                <li>Custom packaging cards on request</li>
              </ul>
            </div>
            <form onSubmit={submit} noValidate className="grid gap-7">
              <div className="grid gap-7 sm:grid-cols-2">
                <Field label="Company name" id="q1" error={e.company}><input id="q1" className="field" value={f.company} onChange={(x) => setF({ ...f, company: x.target.value })} /></Field>
                <Field label="Contact name" id="q2" error={e.contact}><input id="q2" className="field" value={f.contact} onChange={(x) => setF({ ...f, contact: x.target.value })} /></Field>
                <Field label="Business email" id="q3" error={e.email}><input id="q3" type="email" className="field" value={f.email} onChange={(x) => setF({ ...f, email: x.target.value })} /></Field>
                <Field label="Number of garments" id="q4" error={e.quantity}><input id="q4" type="number" min={10} className="field tabular" value={f.quantity} onChange={(x) => setF({ ...f, quantity: x.target.value })} /></Field>
              </div>
              <div>
                <p className="label">Desired variants</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {PRODUCTS.map((p) => {
                    const on = f.variants.includes(p.short);
                    return (
                      <button type="button" key={p.slug} aria-pressed={on} onClick={() => setF({ ...f, variants: on ? f.variants.filter((v) => v !== p.short) : [...f.variants, p.short] })} className={cn("flex items-center gap-2 border px-3 py-2.5 text-[13px] transition-colors", on ? "border-ivory" : "border-[#2a2a2a] text-silver hover:text-ivory")}>
                        <Swatch garment={p.garment} qr={p.qrColor} size={13} /> {p.short}
                      </button>
                    );
                  })}
                </div>
                {e.variants && <p className="mt-1.5 text-[12px] text-bad">{e.variants}</p>}
              </div>
              <div className="grid gap-7 sm:grid-cols-2">
                <Field label="Intended use" id="q5"><select id="q5" className="field [&>option]:bg-[#111]" value={f.use} onChange={(x) => setF({ ...f, use: x.target.value })}>{USES.map((u) => <option key={u}>{u}</option>)}</select></Field>
                <Field label="Preferred digital experience" id="q6"><select id="q6" className="field [&>option]:bg-[#111]" value={f.experience} onChange={(x) => setF({ ...f, experience: x.target.value })}>{EXPERIENCES.map((u) => <option key={u}>{u}</option>)}</select></Field>
              </div>
              <Field label="Custom branding requirements" id="q7" hint="For example, a company card in the packaging."><input id="q7" className="field" value={f.branding} onChange={(x) => setF({ ...f, branding: x.target.value })} /></Field>
              <Field label="Message" id="q8"><textarea id="q8" rows={4} className="field resize-none" value={f.message} onChange={(x) => setF({ ...f, message: x.target.value })} /></Field>
              <button className="btn btn-primary w-full sm:w-max" disabled={busy}>{busy ? <><Spinner /> Sending request</> : "Request a quote"}</button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

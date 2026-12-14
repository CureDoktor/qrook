"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Building2, Users, Megaphone, Gift } from "lucide-react";
import { PRODUCTS, SPECS, CARE } from "@/lib/catalog";
import { Garment, EmbroideryDetail, FabricDetail, QRDetail, LifestyleConcept } from "@/components/brand/Garment";
import { BrandedQR } from "@/components/brand/BrandedQR";
import { QSymbol, Lockup } from "@/components/brand/Symbol";
import { Reveal, RevealText, PrototypeNote } from "@/components/ui/bits";
import { PhoneFrame, PublicIdentity } from "@/components/identity/PublicIdentity";
import { GiftCardPreview } from "@/components/studio/Studio";
import { DEMO_IDENTITIES } from "./HomeView";
import { EASE_OUT } from "@/components/ui/motion";
import { cn } from "@/lib/utils";
import { DEMO_CODES } from "@/lib/seed";

const P = (s: string) => PRODUCTS.find((p) => p.slug === s)!;

function PageHero({ eyebrow, lines, intro, children }: { eyebrow: string; lines: string[]; intro?: string; children?: React.ReactNode }) {
  return (
    <section className="wrap pb-20 pt-32 md:pt-44">
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8 }} className="eyebrow">
        {eyebrow}
      </motion.p>
      <h1 className="display mt-5 max-w-5xl text-[clamp(48px,8vw,112px)] leading-[0.95]">
        <RevealText lines={lines} />
      </h1>
      {intro && (
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.8, ease: EASE_OUT }} className="mt-8 max-w-xl text-[16px] leading-relaxed text-silver">
          {intro}
        </motion.p>
      )}
      {children}
    </section>
  );
}

/* ---------------- How it works ---------------- */
export function HowItWorks() {
  const steps = [
    { t: "Choose your garment", d: "Six signatures, one price. Black for men, white for women, each with its own colour.", v: <Garment product={P("aurum")} view="front" className="w-full" /> },
    { t: "Create your identity", d: "A name, a destination, a photo if you like. Under a minute in QROOK Studio, or later from My QROOK.", v: <div className="flex justify-center bg-[#0e0e0e] py-6"><PhoneFrame scale={0.62}><PublicIdentity identity={DEMO_IDENTITIES.personal} preview animate={false} /></PhoneFrame></div> },
    { t: "Wear it", d: "A small embroidered symbol on the front. A large, individually generated QR signature on the back.", v: <Garment product={P("aurum")} view="back" className="w-full" /> },
    { t: "Change it whenever you like", d: "The code is permanent. Where it leads is not. Connect several garments to one identity, or give each its own.", v: <div className="grid aspect-[5/6] place-items-center bg-[#0e0e0e]"><BrandedQR seed="how" fg="#B9A17A" size="58%" /></div> },
  ];
  return (
    <>
      <PageHero eyebrow="How it works" lines={["Beyond what", "you wear."]} intro="Every QROOK garment carries a permanent digital identity. Here is how it comes together." />
      <section className="wrap grid gap-x-5 gap-y-16 pb-28 md:grid-cols-2 xl:grid-cols-4">
        {steps.map((s, i) => (
          <Reveal key={s.t} delay={i * 0.06}>
            <div className="overflow-hidden">{s.v}</div>
            <p className="mt-6 font-mono text-[11px] text-champagne">0{i + 1}</p>
            <h2 className="display mt-2 text-3xl">{s.t}</h2>
            <p className="mt-3 text-[14px] leading-relaxed text-silver">{s.d}</p>
          </Reveal>
        ))}
      </section>
      <section className="border-y border-[#1a1a1a] bg-ink py-24">
        <div className="wrap grid gap-12 md:grid-cols-3">
          {[
            ["Permanent", "One garment, one public code, for life. It never changes, even when ownership does."],
            ["Private", "Your public code never grants access to your account. Gifts are claimed with a separate, single-use activation code."],
            ["Honest", "QROOK counts meaningful visits, not raw requests, and never fingerprints visitors."],
          ].map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.06}>
              <QSymbol size={16} color="#B9A17A" />
              <h3 className="display mt-5 text-3xl">{t}</h3>
              <p className="mt-3 text-[14px] leading-relaxed text-silver">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="wrap flex flex-col items-start gap-6 py-28 md:flex-row md:items-center md:justify-between">
        <h2 className="display text-4xl md:text-5xl">See it for yourself.</h2>
        <div className="flex flex-wrap gap-3">
          <Link href={`/s/${DEMO_CODES.personal}`} className="btn btn-ghost">Open a live QROOK page</Link>
          <Link href="/shop" className="btn btn-primary">Shop the collection</Link>
        </div>
      </section>
    </>
  );
}

/* ---------------- Craftsmanship ---------------- */
export function Craftsmanship() {
  const st = P("sterling");
  return (
    <>
      <PageHero eyebrow="Craftsmanship" lines={["Luxury you", "can feel."]} intro="Fashion comes first. Technology adds value. Every QROOK is designed to be desired on its own merits." />
      <section className="wrap grid gap-3 pb-24 md:grid-cols-3">
        <Reveal><FabricDetail product={P("aurum")} className="aspect-[4/5] h-auto w-full" /><p className="mt-3 text-[12px] text-muted">240 GSM long-staple compact combed cotton</p></Reveal>
        <Reveal delay={0.06}><EmbroideryDetail product={st} className="aspect-[4/5] w-full" /><p className="mt-3 text-[12px] text-muted">Embroidered QROOK symbol</p></Reveal>
        <Reveal delay={0.12}><QRDetail product={P("rouge")} className="aspect-[4/5] w-full" /><p className="mt-3 text-[12px] text-muted">Precision matte QR decoration</p></Reveal>
      </section>
      <section className="border-t border-[#1a1a1a] py-24">
        <div className="wrap grid gap-16 lg:grid-cols-2">
          <Reveal>
            <h2 className="display text-4xl md:text-5xl">The specification.</h2>
            <p className="mt-4 max-w-md text-[14px] text-silver">Proposed product specification for Collection 001. Final values will be confirmed through physical sampling and testing.</p>
          </Reveal>
          <dl className="divide-y divide-[#1c1c1c] border-y border-[#1c1c1c]">
            {SPECS.map(([k, v], i) => (
              <Reveal key={k} delay={i * 0.03} className="grid grid-cols-[140px_1fr] py-4 text-[14px]">
                <dt className="text-muted">{k}</dt>
                <dd>{v}</dd>
              </Reveal>
            ))}
          </dl>
        </div>
      </section>
      <section className="bg-ink py-24">
        <div className="wrap grid gap-12 md:grid-cols-2">
          <Reveal>
            <h2 className="display text-4xl">Built to last. Validated before we promise it.</h2>
          </Reveal>
          <Reveal delay={0.06} className="space-y-4 text-[14px] leading-relaxed text-silver">
            <p>QROOK is targeting exceptional wash durability for the QR decoration, potentially up to 100 wash cycles. That target is subject to successful physical product validation, and we will publish results once testing is complete.</p>
            <p>We make no fabric certification claims until they are established.</p>
            <ul className="list-inside list-disc">{CARE.slice(0, 3).map((c) => <li key={c}>{c}</li>)}</ul>
          </Reveal>
        </div>
      </section>
    </>
  );
}

/* ---------------- About ---------------- */
export function About() {
  return (
    <>
      <PageHero eyebrow="Our story" lines={["Individuality is", "the new luxury."]} intro="QROOK began with a simple idea: the clothes we wear already say something about us. What if they could say a little more, and only what we choose?" />
      <section className="wrap grid items-center gap-16 pb-28 lg:grid-cols-2">
        <Reveal>
          <LifestyleConcept product={P("aurum")} className="aspect-[4/5] w-full" />
        </Reveal>
        <Reveal delay={0.08} className="space-y-6 text-[15px] leading-relaxed text-silver">
          <p className="display text-3xl leading-snug text-ivory">QROOK is not a novelty. It is a fashion brand with a digital ecosystem behind every garment.</p>
          <p>We design premium clothing first: heavyweight cotton, a precise structured fit, a small embroidered symbol and a QR signature that reads as design before it reads as technology.</p>
          <p>Behind each garment sits a permanent digital identity, owned by the person who wears it. A personal introduction, a portfolio, a company. Changed whenever they like, never on the garment itself.</p>
          <p>Our symbol is two opposing angular forms, an incomplete square. It is open by design: the rest of the story belongs to the person wearing it.</p>
        </Reveal>
      </section>
      <section className="flex flex-col items-center border-t border-[#1a1a1a] py-28 text-center">
        <Reveal>
          <Lockup direction="column" size={24} />
        </Reveal>
        <Reveal delay={0.1}>
          <p className="mt-10 text-[11px] uppercase tracking-[0.3em] text-silver">Milan · Copenhagen · London · New York</p>
        </Reveal>
      </section>
    </>
  );
}

/* ---------------- Gifts ---------------- */
export function Gifts() {
  const [name, setName] = useState("Sara");
  const [msg, setMsg] = useState("For every room you walk into.");
  return (
    <>
      <section className="relative overflow-hidden bg-[#0b0b0b]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,#231d16,transparent_60%)]" />
        <div className="wrap relative grid min-h-[100svh] items-center gap-12 pb-20 pt-32 lg:grid-cols-2">
          <div>
            <p className="eyebrow">QROOK Gifts</p>
            <h1 className="display mt-5 text-[clamp(48px,7vw,104px)] leading-[0.95]">
              <RevealText lines={["Something as", "unique as", "they are."]} />
            </h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.8 }} className="mt-8 max-w-md text-[15px] leading-relaxed text-silver">
              A garment they will want to wear, and a digital identity that is entirely theirs. You choose the piece. They claim it and make it their own.
            </motion.p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/customize?product=blush&for=gift" className="btn btn-primary">Give a QROOK</Link>
              <Link href="/activate" className="btn btn-ghost">Received one? Activate</Link>
            </div>
          </div>
          <Reveal className="flex justify-center">
            <GiftCardPreview name={name} message={msg} presentation="atelier" />
          </Reveal>
        </div>
      </section>
      <section className="wrap grid gap-16 py-28 lg:grid-cols-[minmax(0,1fr)_1.2fr]">
        <Reveal>
          <h2 className="display text-4xl md:text-5xl">The presentation.</h2>
          <ul className="mt-8 space-y-4 text-[14px] text-silver">
            {["Matte black box with the QROOK symbol", "Refined tissue paper", "Personalized message card", "Private, single-use activation card"].map((x) => (
              <li key={x} className="flex gap-3"><QSymbol size={11} color="#B9A17A" className="mt-1.5" /> {x}</li>
            ))}
          </ul>
          <div className="mt-10 grid max-w-sm gap-5">
            <label className="label" htmlFor="gn">Try it · recipient</label>
            <input id="gn" className="field -mt-4" value={name} onChange={(e) => setName(e.target.value)} maxLength={24} />
            <label className="label" htmlFor="gm">Message</label>
            <input id="gm" className="field -mt-4" value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={80} />
          </div>
        </Reveal>
        <div className="grid gap-px bg-[#1c1c1c] sm:grid-cols-2">
          {[
            ["01", "Choose", "Select a garment and size. Mark it as a gift in Studio or in your bag."],
            ["02", "Write", "Add a personal message and choose the Signature box or Atelier presentation."],
            ["03", "Deliver", "Ship to yourself or directly to them. No prices inside."],
            ["04", "Claim", "They enter the private code at qrook.com/activate and create their own identity."],
          ].map(([n, t, d], i) => (
            <Reveal key={n} delay={i * 0.05} className="bg-obsidian p-8">
              <span className="font-mono text-[11px] text-champagne">{n}</span>
              <p className="display mt-3 text-3xl">{t}</p>
              <p className="mt-2 text-[14px] leading-relaxed text-silver">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="border-t border-[#1a1a1a] py-24">
        <div className="wrap">
          <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="display text-4xl md:text-5xl">Choose their signature.</h2>
            <p className="max-w-sm text-[13px] text-silver">The buyer keeps the order history. The recipient owns the garment and its identity.</p>
          </Reveal>
          <div className="mt-12 grid grid-cols-3 gap-2 md:grid-cols-6">
            {PRODUCTS.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.04}>
                <Link href={`/customize?product=${p.slug}&for=gift`} className="group block">
                  <div className="overflow-hidden"><Garment product={p} view="back" className="w-full transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.04]" /></div>
                  <p className="mt-3 text-[13px]">{p.short}</p>
                  <p className="text-[11px] text-muted">Gift this →</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

/* ---------------- Teams ---------------- */
const MODES = [
  { k: "company", icon: Building2, t: "Company Mode", d: "Every garment opens one shared company identity. Each garment keeps its own code and analytics. Employees need no account.", id: DEMO_IDENTITIES.company },
  { k: "employee", icon: Users, t: "Employee Mode", d: "Each garment connects to its wearer's professional identity. Optionally invite employees to manage their own profile.", id: { ...DEMO_IDENTITIES.professional, displayName: "Mila Novak", bio: "Principal Engineer, Studio North", primaryLabel: "Connect on LinkedIn", primaryUrl: "https://linkedin.com/in/milanovak", links: [] } },
  { k: "campaign", icon: Megaphone, t: "Campaign Mode", d: "Different collections lead to different campaigns. Change the destination of an entire collection in one step.", id: { ...DEMO_IDENTITIES.creator, displayName: "Studio North at Signal", bio: "Join our talk on connected experiences. Hall B, 14:30.", primaryLabel: "Watch the talk", primaryUrl: "https://studionorth.co/signal", theme: "ivory" as const, accent: "#C5A66B", links: [] } },
  { k: "gift", icon: Gift, t: "Gift Mode", d: "Corporate gifts, individually claimed. Each recipient activates their own garment with a private code.", id: null },
];

export function Teams() {
  const [mode, setMode] = useState(0);
  const m = MODES[mode];
  return (
    <>
      <section className="relative overflow-hidden bg-[#0b0b0b]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_80%_20%,#1c1f22,transparent_60%)]" />
        <div className="wrap relative grid min-h-[100svh] items-end gap-12 pb-20 pt-32 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <p className="eyebrow">QROOK Teams</p>
            <h1 className="display mt-5 text-[clamp(56px,9vw,128px)] leading-[0.92]">
              <RevealText lines={["Wear your", "culture."]} />
            </h1>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.8 }} className="mt-8 max-w-md text-[15px] leading-relaxed text-silver">
              Premium connected fashion for teams that want to stand apart.
            </motion.p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/teams/quote" className="btn btn-primary">Request a quote</Link>
              <Link href="/workspace/studio-north" className="btn btn-ghost">Explore the demo workspace</Link>
            </div>
          </div>
          <Reveal className="grid grid-cols-4 gap-1.5">
            {Array.from({ length: 12 }).map((_, i) => {
              const p = PRODUCTS[[1, 0, 5, 2, 3, 1, 4, 0, 1, 5, 2, 3][i]];
              return (
                <motion.div key={i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.04, duration: 0.7, ease: EASE_OUT }}>
                  <Garment product={p} view="back" seed={`team-${i}`} className="w-full" />
                </motion.div>
              );
            })}
          </Reveal>
        </div>
      </section>

      <section className="wrap py-28">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">The concept</p>
          <h2 className="display mt-4 text-4xl md:text-6xl">One wardrobe. Every story your company tells.</h2>
          <p className="mt-6 text-[15px] leading-relaxed text-silver">Team-building, conferences, hospitality and creative studios. Every garment is premium clothing first, and a living connection to your company second.</p>
        </Reveal>
        <div className="mt-16 grid gap-12 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="grid gap-px border border-[#1f1f1f] bg-[#1f1f1f] sm:grid-cols-2" role="tablist" aria-label="Corporate modes">
            {MODES.map((x, i) => (
              <button key={x.k} role="tab" aria-selected={mode === i} onClick={() => setMode(i)} className={cn("relative bg-obsidian p-7 text-left transition-colors duration-200", mode === i ? "" : "hover:bg-[#0e0e0e]")}>
                {mode === i && <motion.span layoutId="mode-hl" className="absolute inset-0 bg-[#131313]" transition={{ duration: 0.35, ease: EASE_OUT }} />}
                <span className="relative">
                  <x.icon size={18} strokeWidth={1.3} className={mode === i ? "text-champagne" : "text-silver"} />
                  <span className="display mt-5 block text-3xl">{x.t}</span>
                  <span className="mt-2 block text-[13px] leading-relaxed text-silver">{x.d}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="flex justify-center">
            <PhoneFrame scale={0.85}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={m.k} className="min-h-full" initial={{ opacity: 0, filter: "blur(8px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} exit={{ opacity: 0, filter: "blur(8px)" }} transition={{ duration: 0.35, ease: EASE_OUT }}>
                  {m.id ? (
                    <PublicIdentity identity={m.id} preview animate={false} />
                  ) : (
                    <div className="flex min-h-[620px] flex-col items-center justify-center bg-obsidian px-8 text-center">
                      <QSymbol size={24} />
                      <p className="display mt-8 text-3xl">A gift awaits activation.</p>
                      <p className="mt-3 text-[12px] text-silver">Claimed privately by its recipient.</p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </PhoneFrame>
          </div>
        </div>
      </section>

      <section className="border-y border-[#1a1a1a] bg-ink py-24">
        <div className="wrap grid gap-12 md:grid-cols-3">
          {[
            ["Bulk personalization", "Assign one identity to a hundred garments, or a unique one to each, in a single step."],
            ["Team management", "Assign garments to people, let employees manage their own profile, or transfer a garment to personal ownership."],
            ["Corporate gifting", "Individually presented, privately activated. The recipient owns it; your company keeps the order history."],
          ].map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.06}>
              <QSymbol size={14} color="#B9A17A" />
              <h3 className="display mt-5 text-3xl">{t}</h3>
              <p className="mt-3 text-[14px] leading-relaxed text-silver">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="wrap grid items-center gap-12 py-28 lg:grid-cols-2">
        <Reveal>
          <h2 className="display text-4xl md:text-6xl">Ready when you are.</h2>
          <p className="mt-6 max-w-md text-[15px] text-silver">Tell us about your team, your event or your idea. A QROOK Teams advisor will prepare a proposal.</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/teams/quote" className="btn btn-primary">Request a quote <ArrowRight size={14} /></Link>
            <Link href="/workspace/studio-north" className="btn btn-ghost">Open demo workspace</Link>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <PrototypeNote>The demo workspace “Studio North” shows 100 garments across three collections, with collections, members, identities and analytics.</PrototypeNote>
        </Reveal>
      </section>
    </>
  );
}

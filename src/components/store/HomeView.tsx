"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { ArrowRight } from "lucide-react";
import { PRODUCTS } from "@/lib/catalog";
import { Garment, EmbroideryDetail, FabricDetail, QRDetail, garmentTone } from "@/components/brand/Garment";
import { BrandedQR } from "@/components/brand/BrandedQR";
import { QSymbol } from "@/components/brand/Symbol";
import { ProductCard } from "./ProductCard";
import { Reveal, RevealText, Segmented } from "@/components/ui/bits";
import { EASE_OUT } from "@/components/ui/motion";
import { PhoneFrame, PublicIdentity, type IdentityLike } from "@/components/identity/PublicIdentity";
import { cn } from "@/lib/utils";

const aurum = PRODUCTS.find((p) => p.slug === "aurum")!;
const rouge = PRODUCTS.find((p) => p.slug === "rouge")!;
const sterling = PRODUCTS.find((p) => p.slug === "sterling")!;
const amethyst = PRODUCTS.find((p) => p.slug === "amethyst")!;

export const DEMO_IDENTITIES: Record<string, IdentityLike & { label: string }> = {
  personal: { label: "Personal", template: "personal", displayName: "Nikola", bio: "Entrepreneur. Creator. Explorer.", primaryUrl: "https://instagram.com/nikola.qrook", primaryLabel: "Connect on Instagram", theme: "obsidian", accent: "#B9A17A", links: [{ id: "1", label: "Explore my work", url: "https://nikola.studio" }, { id: "2", label: "Discover QROOK", url: "/" }] },
  professional: { label: "Professional", template: "professional", displayName: "Alex Morgan", bio: "Product Designer & Creative Director", primaryUrl: "https://alexmorgan.design", primaryLabel: "View portfolio", theme: "stone", accent: "#141414", links: [{ id: "1", label: "Connect on LinkedIn", url: "https://linkedin.com/in/alexmorgan" }] },
  creator: { label: "Creator", template: "creator", displayName: "Maya Lior", bio: "New album out now. Live in Lisbon, 12 March.", primaryUrl: "https://open.spotify.com/artist/mayalior", primaryLabel: "Listen on Spotify", theme: "carbon", accent: "#D16C91", links: [{ id: "1", label: "Watch the film", url: "https://youtube.com/@mayalior" }, { id: "2", label: "Tour dates", url: "https://mayalior.com/tour" }] },
  company: { label: "Company", template: "business", displayName: "Studio North", bio: "Designing meaningful experiences.", primaryUrl: "https://studionorth.co", primaryLabel: "Explore our company", theme: "ivory", accent: "#B47C50", links: [{ id: "1", label: "Meet our team", url: "https://studionorth.co/team" }, { id: "2", label: "Discover QROOK Teams", url: "/teams" }] },
};

function Hero() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 800], [0, 120]);
  const o = useTransform(scrollY, [0, 600], [1, 0.3]);
  return (
    <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-[#0a0a0a]">
      <motion.div style={{ y, opacity: o }} className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_65%_35%,#1f1c18_0%,#0a0a0a_70%)]" />
        <motion.div
          className="absolute right-[34%] top-[24%] hidden w-[27%] lg:block"
          initial={{ opacity: 0, x: -30, filter: "blur(10px)" }}
          animate={{ opacity: 0.95, x: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.8, ease: EASE_OUT, delay: 0.25 }}
        >
          <Garment product={rouge} view="back" seed="hero-rouge" backdrop={false} className="w-full" />
        </motion.div>
        <motion.div
          className="absolute right-[-12%] top-[8%] w-[92%] sm:right-[-4%] sm:w-[62%] lg:right-[4%] lg:top-[6%] lg:w-[46%]"
          initial={{ opacity: 0, scale: 1.06, filter: "blur(10px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 1.8, ease: EASE_OUT }}
        >
          <Garment product={aurum} view="back" seed="hero-aurum" backdrop={false} className="w-full" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#090909] via-transparent to-transparent" />
        <div className="grain absolute inset-0" />
      </motion.div>
      <div className="wrap relative z-10 pb-16 pt-40 md:pb-24">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.4 }} className="eyebrow mb-8 text-ivory/70">
          Collection 001 / The Original
        </motion.p>
        <h1 className="display text-[clamp(56px,10vw,148px)] leading-[0.92]">
          <RevealText lines={["Wear your", "identity."]} delay={0.2} />
        </h1>
        <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.7, ease: EASE_OUT }} className="mt-8 max-w-md text-[15px] leading-relaxed text-ivory/75">
          Premium clothing. Personal identity. Endless possibilities.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.85, ease: EASE_OUT }} className="mt-10 flex flex-wrap gap-3">
          <Link href="/collections/original" className="btn btn-primary">
            Explore the collection
          </Link>
          <Link href="/how-it-works" className="btn btn-ghost">
            Discover QROOK
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

function Collection() {
  const [f, setF] = useState<"all" | "men" | "women">("all");
  const list = useMemo(() => PRODUCTS.filter((p) => f === "all" || p.gender === f), [f]);
  return (
    <section className="wrap py-28 md:py-36">
      <div className="mb-12 flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <Reveal>
          <p className="eyebrow">Collection 001</p>
          <h2 className="display mt-4 text-5xl md:text-6xl">The Original</h2>
          <p className="mt-4 max-w-md text-[14px] leading-relaxed text-silver">Six garments. One price. Three obsidian black pieces for men, three warm white pieces for women, each with its own signature colour.</p>
        </Reveal>
        <Segmented value={f} onChange={setF} options={[{ value: "all", label: "All" }, { value: "men", label: "Men" }, { value: "women", label: "Women" }]} />
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-12 md:grid-cols-3 md:gap-x-5">
        <AnimatePresence mode="popLayout" initial={false}>
          {list.map((p) => (
            <motion.div
              key={p.slug}
              layout="position"
              initial={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)", transition: { duration: 0.24, ease: EASE_OUT } }}
              exit={{ opacity: 0, scale: 0.98, filter: "blur(2px)", transition: { duration: 0.14, ease: EASE_OUT } }}
              transition={{ layout: { duration: 0.3, ease: EASE_OUT } }}
            >
              <ProductCard product={p} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}

function Beyond() {
  const steps = [
    ["Wear", "A garment designed to be desired on its own merits."],
    ["Scan", "Anyone can scan the signature on your back."],
    ["Discover", "They arrive at your QROOK page, not an advert."],
    ["Connect", "Your profile, your work, your world. Changed whenever you like."],
  ];
  return (
    <section className="border-y border-[#1a1a1a] bg-ink py-28 md:py-40">
      <div className="wrap grid items-center gap-16 lg:grid-cols-2">
        <Reveal className="relative mx-auto aspect-square w-full max-w-[520px]">
          <div className="absolute inset-0 grid place-items-center bg-[#0c0c0c]">
            <BrandedQR seed="beyond" fg="#F5F3EF" size="62%" />
          </div>
          <span className="absolute left-4 top-4 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Permanent · QRK-001-AU-000142</span>
          <span className="absolute bottom-4 right-4 font-mono text-[10px] uppercase tracking-[0.2em] text-champagne">Destination · editable</span>
        </Reveal>
        <div>
          <Reveal>
            <p className="eyebrow">Beyond clothing</p>
            <h2 className="display mt-4 text-5xl md:text-7xl">More than meets the eye.</h2>
            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-silver">
              The code on your back is permanent. Where it leads is yours to decide, today and every day after. Change your page whenever you like. The garment never changes.
            </p>
          </Reveal>
          <ol className="mt-14 grid gap-px bg-[#1f1f1f] sm:grid-cols-2">
            {steps.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 0.06} className="bg-ink p-6">
                <span className="font-mono text-[10px] text-champagne">0{i + 1}</span>
                <p className="display mt-3 text-3xl">{t}</p>
                <p className="mt-2 text-[13px] leading-relaxed text-silver">{d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Demo() {
  const [k, setK] = useState<keyof typeof DEMO_IDENTITIES>("personal");
  return (
    <section className="wrap py-28 md:py-40">
      <div className="grid items-center gap-16 lg:grid-cols-[minmax(0,1fr)_auto_1fr]">
        <Reveal>
          <p className="eyebrow">Interactive demonstration</p>
          <h2 className="display mt-4 text-5xl md:text-6xl">One garment. Any identity.</h2>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-silver">This is what someone sees after scanning a QROOK. Switch identities to see how the same garment can carry a different story.</p>
          <div className="mt-10 flex flex-col gap-px border border-[#222]" role="tablist" aria-label="Identity type">
            {Object.entries(DEMO_IDENTITIES).map(([key, v]) => (
              <button
                key={key}
                role="tab"
                aria-selected={k === key}
                onClick={() => setK(key)}
                className={cn("relative flex items-center justify-between px-5 py-4 text-left transition-colors duration-200", k === key ? "text-ivory" : "text-silver hover:text-ivory")}
              >
                {k === key && <motion.span layoutId="demo-tab" className="absolute inset-0 bg-[#151515]" transition={{ duration: 0.35, ease: EASE_OUT }} />}
                <span className="relative text-[13px] uppercase tracking-[0.2em]">{v.label} identity</span>
                <span className="relative font-mono text-[11px] text-muted">{v.displayName}</span>
              </button>
            ))}
          </div>
          <Link href={`/experience/demo?type=${k}`} className="btn btn-primary mt-10">
            Experience QROOK <ArrowRight size={14} />
          </Link>
        </Reveal>
        <Reveal delay={0.1} className="flex justify-center">
          <PhoneFrame>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={k}
                className="min-h-full"
                initial={{ opacity: 0, filter: "blur(8px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(8px)" }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
              >
                <PublicIdentity identity={DEMO_IDENTITIES[k]} preview animate={false} />
              </motion.div>
            </AnimatePresence>
          </PhoneFrame>
        </Reveal>
        <Reveal delay={0.2} className="hidden lg:block">
          <Garment product={k === "personal" ? aurum : k === "professional" ? sterling : k === "creator" ? PRODUCTS[3] : PRODUCTS[0]} view="back" seed={`demo-${k}`} className="w-full" />
          <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Same permanent code · new destination</p>
        </Reveal>
      </div>
    </section>
  );
}

function Craft() {
  const specs = ["240 GSM premium cotton", "Precision embroidery", "Carefully engineered QR decoration", "Structured fit", "Individual serial number"];
  return (
    <section className="bg-[#0c0c0c] py-28 md:py-40">
      <div className="wrap">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">Craftsmanship</p>
          <h2 className="display mt-4 text-5xl md:text-7xl">Luxury you can feel.</h2>
        </Reveal>
        <div className="mt-16 grid gap-3 md:grid-cols-12">
          <Reveal className="md:col-span-7">
            <FabricDetail product={aurum} className="aspect-[4/3] h-auto w-full" />
            <p className="mt-3 text-[12px] text-muted">240 GSM long-staple compact combed cotton (proposed specification)</p>
          </Reveal>
          <div className="grid grid-cols-2 gap-3 md:col-span-5 md:grid-cols-1">
            <Reveal delay={0.08}>
              <EmbroideryDetail product={sterling} className="aspect-[4/3] w-full" />
            </Reveal>
            <Reveal delay={0.14}>
              <QRDetail product={amethyst} className="aspect-[4/3] w-full" />
            </Reveal>
          </div>
        </div>
        <ul className="mt-16 grid gap-px bg-[#1f1f1f] sm:grid-cols-2 lg:grid-cols-5">
          {specs.map((s, i) => (
            <Reveal as="li" key={s} delay={i * 0.05} className="bg-[#0c0c0c] px-1 py-6 sm:px-5">
              <span className="font-mono text-[10px] text-muted">0{i + 1}</span>
              <p className="mt-2 text-[14px] text-ivory">{s}</p>
            </Reveal>
          ))}
        </ul>
        <p className="mt-8 max-w-xl text-[12px] leading-relaxed text-muted">
          Specifications describe the intended product. QROOK is targeting exceptional wash durability, potentially up to 100 cycles, subject to physical product validation.
        </p>
        <Link href="/craftsmanship" className="link-underline mt-8 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em]">
          Explore craftsmanship <ArrowRight size={13} />
        </Link>
      </div>
    </section>
  );
}

const SCENES = [
  { t: "After hours", d: "Evening social events", p: aurum, bg: "radial-gradient(ellipse at 30% 20%, #3a2b1c 0%, #0b0a09 65%)" },
  { t: "The counter", d: "Premium bars and restaurants", p: rouge, bg: "radial-gradient(ellipse at 70% 30%, #3b1a1f 0%, #0c0909 65%)" },
  { t: "In transit", d: "Travel", p: sterling, bg: "radial-gradient(ellipse at 50% 10%, #26303a 0%, #0a0b0d 65%)" },
  { t: "The introduction", d: "Networking", p: PRODUCTS[0], bg: "radial-gradient(ellipse at 20% 70%, #2b2118 0%, #0b0a09 65%)" },
  { t: "The studio", d: "Creative professionals", p: amethyst, bg: "linear-gradient(160deg, #e7e2d9 0%, #a8a196 100%)" },
  { t: "By invitation", d: "Private events", p: PRODUCTS[3], bg: "radial-gradient(ellipse at 60% 40%, #3a2230 0%, #0c0a0b 65%)" },
];

function Lifestyle() {
  return (
    <section className="py-28 md:py-40">
      <div className="wrap">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">Worn in the world</p>
            <h2 className="display mt-4 max-w-2xl text-5xl md:text-6xl">Designed for the rooms that matter.</h2>
          </div>
          <p className="max-w-xs text-[12px] text-muted">Concept imagery. Campaign photography to follow.</p>
        </Reveal>
      </div>
      <div className="no-scrollbar mt-14 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 md:px-10 xl:px-16">
        {SCENES.map((s, i) => (
          <Reveal key={s.t} delay={i * 0.05} className="w-[78vw] shrink-0 snap-start sm:w-[44vw] lg:w-[30vw]">
            <div className="group relative aspect-[3/4] overflow-hidden" style={{ background: s.bg }}>
              <div className="absolute inset-[14%_12%_4%] transition-transform duration-[1200ms] ease-[var(--ease-out)] group-hover:scale-[1.04]">
                <Garment product={s.p} view={i % 2 ? "front" : "back"} seed={`scene-${i}`} backdrop={false} className="h-full w-full" />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="grain absolute inset-0" />
              <div className="absolute bottom-5 left-5 right-5">
                <p className="text-[10px] uppercase tracking-[0.24em] text-ivory/70">{s.d}</p>
                <p className="display mt-1 text-3xl text-ivory">{s.t}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function TeamsTeaser() {
  return (
    <section className="relative overflow-hidden border-y border-[#1a1a1a] bg-ink">
      <div className="wrap grid items-center gap-12 py-28 md:py-36 lg:grid-cols-2">
        <Reveal>
          <p className="eyebrow">QROOK Teams</p>
          <h2 className="display mt-4 text-5xl md:text-7xl">Wear your culture.</h2>
          <p className="mt-6 max-w-md text-[15px] leading-relaxed text-silver">Connected fashion for teams, companies, and extraordinary events.</p>
          <Link href="/teams" className="btn btn-ghost mt-10">
            Discover QROOK Teams
          </Link>
        </Reveal>
        <Reveal delay={0.1} className="grid grid-cols-3 gap-2">
          {[PRODUCTS[1], PRODUCTS[0], PRODUCTS[5], PRODUCTS[1], PRODUCTS[2], PRODUCTS[3]].map((p, i) => (
            <Garment key={i} product={p} view="back" seed="studio-north" className="w-full" />
          ))}
        </Reveal>
      </div>
    </section>
  );
}

function Gifts() {
  return (
    <section className="wrap grid items-center gap-14 py-28 md:py-40 lg:grid-cols-2">
      <Reveal className="relative order-2 aspect-[4/3] overflow-hidden bg-[#0d0d0d] lg:order-1">
        <div className="absolute left-[12%] top-[18%] h-[58%] w-[52%] bg-[#060606] shadow-[0_40px_80px_rgba(0,0,0,.7)]">
          <div className="absolute inset-0 grid place-items-center">
            <QSymbol size={44} color="#2a2a2a" />
          </div>
        </div>
        <div className="absolute right-[12%] top-[30%] w-[36%] rotate-[4deg] bg-stone p-5 text-obsidian shadow-[0_20px_40px_rgba(0,0,0,.5)]">
          <QSymbol size={14} color="#0b0b0b" />
          <p className="display mt-6 text-[22px] leading-tight">This one is yours.</p>
          <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#5c5850]">Claim your identity.</p>
          <p className="mt-6 font-mono text-[9px] text-[#5c5850]">QRK-••••-••••</p>
        </div>
        <div className="grain absolute inset-0" />
      </Reveal>
      <Reveal className="order-1 lg:order-2">
        <p className="eyebrow">Gifts</p>
        <h2 className="display mt-4 text-5xl md:text-7xl">Something as unique as they are.</h2>
        <p className="mt-6 max-w-md text-[15px] leading-relaxed text-silver">Presented in a matte black box with a personal message and a private activation card. They claim it. They make it theirs.</p>
        <Link href="/gifts" className="btn btn-primary mt-10">
          Give a QROOK
        </Link>
      </Reveal>
    </section>
  );
}

function Statement() {
  return (
    <section className="flex min-h-[80svh] flex-col items-center justify-center bg-[#060606] px-6 py-28 text-center">
      <Reveal>
        <h2 className="display mx-auto max-w-5xl text-[clamp(48px,8vw,120px)] leading-[0.95]">Individuality is the new luxury.</h2>
      </Reveal>
      <Reveal delay={0.2} className="mt-20">
        <QSymbol size={56} color="#F5F3EF" />
      </Reveal>
    </section>
  );
}

export function HomeView() {
  void garmentTone;
  return (
    <>
      <Hero />
      <Collection />
      <Beyond />
      <Demo />
      <Craft />
      <Lifestyle />
      <TeamsTeaser />
      <Gifts />
      <Statement />
    </>
  );
}

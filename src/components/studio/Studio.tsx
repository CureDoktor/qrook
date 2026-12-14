"use client";

import { useShallow } from "zustand/react/shallow";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useDirection } from "@/components/ui/useDirection";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Check, Gift, ImagePlus, User as UserIcon, Sparkles, Clock, Layers, Trash2 } from "lucide-react";
import { ACCENTS, GIFT_PRESENTATIONS, PRODUCTS, TEMPLATES, THEMES, getProduct } from "@/lib/catalog";
import type { BagUnitConfig, IdentityDraft, Size, TemplateKey, ThemeKey } from "@/lib/types";
import { useStore, useUser } from "@/lib/store";
import { Garment } from "@/components/brand/Garment";
import { PhoneFrame, PublicIdentity, draftAsIdentity, type IdentityLike } from "@/components/identity/PublicIdentity";
import { Field, PrototypeNote, QuantitySelector, SizeSelector, Swatch } from "@/components/ui/bits";
import { EASE_IN_OUT, EASE_OUT } from "@/components/ui/motion";
import { cn, detectDestination, eur, fileToDataUrl, validUrl } from "@/lib/utils";
import { QSymbol } from "@/components/brand/Symbol";

type Step = "for" | "experience" | "gift" | "content" | "done";
type Multi = "same" | "each" | "later";

const blankDraft = (): IdentityDraft => ({ displayName: "", bio: "", primaryUrl: "", primaryLabel: "", theme: "obsidian", template: "personal", accent: "#B9A17A" });

export function Studio() {
  const sp = useSearchParams();
  const router = useRouter();
  const editKey = sp.get("edit");
  const editUnit = Number(sp.get("unit") ?? 0);
  const bag = useStore((s) => s.bag);
  const editing = editKey ? bag.find((b) => b.id === editKey) : undefined;
  const hydrated = useStore((s) => s.hydrated);

  const [slug, setSlug] = useState(sp.get("product") ?? "aurum");
  const [size, setSize] = useState<Size | null>((sp.get("size") as Size) || null);
  const [qty, setQty] = useState(Math.max(1, Number(sp.get("qty") ?? 1)));
  const [ownership, setOwnership] = useState<"personal" | "gift" | null>(sp.get("for") === "gift" ? "gift" : null);
  const [step, setStep] = useState<Step>(sp.get("for") === "gift" ? "gift" : "for");
  const [mode, setMode] = useState<"new" | "existing" | "later" | null>(null);
  const [existingId, setExistingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<IdentityDraft>(blankDraft());
  const [labelTouched, setLabelTouched] = useState(false);
  const [gift, setGift] = useState({ recipientName: "", message: "", presentation: "signature" as "signature" | "atelier" });
  const [multi, setMulti] = useState<Multi>("same");
  const [unitIdx, setUnitIdx] = useState(0);
  const [units, setUnits] = useState<BagUnitConfig[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loaded, setLoaded] = useState(false);

  const user = useUser();
  const identities = useStore(useShallow((s) => s.identities.filter((i) => s.session.userId && i.ownerType === "user" && i.ownerId === s.session.userId)));
  const addToBag = useStore((s) => s.addToBag);
  const setUnit = useStore((s) => s.setUnit);
  const toast = useStore((s) => s.toast);

  // load existing bag unit when editing
  useEffect(() => {
    if (!hydrated || loaded) return;
    setLoaded(true);
    if (editing) {
      const u = editing.units[editUnit];
      setSlug(editing.productSlug);
      setSize(editing.size);
      setQty(1);
      setOwnership(u.ownership);
      if (u.ownership === "gift") {
        setGift({ recipientName: u.gift?.recipientName ?? "", message: u.gift?.message ?? "", presentation: u.gift?.presentation ?? "signature" });
        setStep("gift");
      } else {
        setStep("experience");
        if (u.identityMode === "new" && u.draft) {
          setMode("new");
          setDraft(u.draft);
          setLabelTouched(true);
        } else if (u.identityMode === "existing") {
          setMode("existing");
          setExistingId(u.existingIdentityId ?? null);
        } else setMode("later");
      }
    }
  }, [hydrated, loaded, editing, editUnit]);

  const p = getProduct(slug) ?? PRODUCTS[0];
  const urlCheck = draft.primaryUrl ? validUrl(draft.primaryUrl) : null;
  const dest = detectDestination(draft.primaryUrl);

  useEffect(() => {
    if (!labelTouched) setDraft((d) => ({ ...d, primaryLabel: d.primaryUrl ? detectDestination(d.primaryUrl).label : "" }));
  }, [draft.primaryUrl, labelTouched]);

  const preview: IdentityLike = useMemo(() => {
    if (mode === "existing" && existingId) {
      const i = identities.find((x) => x.id === existingId);
      if (i) return i;
    }
    return draftAsIdentity({ ...draft, displayName: draft.displayName || (user?.name ?? ""), primaryLabel: draft.primaryLabel || dest.label });
  }, [mode, existingId, identities, draft, user, dest.label]);

  const currentUnit = (): BagUnitConfig => {
    if (ownership === "gift") return { ownership: "gift", identityMode: "later", gift: { ...gift } };
    if (mode === "new") return { ownership: "personal", identityMode: "new", draft: { ...draft, primaryUrl: validUrl(draft.primaryUrl).url?.toString() ?? draft.primaryUrl, primaryLabel: draft.primaryLabel || dest.label } };
    if (mode === "existing") return { ownership: "personal", identityMode: "existing", existingIdentityId: existingId ?? undefined };
    return { ownership: "personal", identityMode: "later" };
  };

  const validateContent = () => {
    const e: Record<string, string> = {};
    if (!draft.displayName.trim() && draft.template !== "minimal") e.displayName = "Add the name visitors will see.";
    const u = validUrl(draft.primaryUrl);
    if (!u.ok) e.primaryUrl = u.error!;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const finishUnit = () => {
    const u = currentUnit();
    if (multi === "each" && qty > 1 && ownership === "personal") {
      const next = [...units];
      next[unitIdx] = u;
      setUnits(next);
      if (unitIdx < qty - 1) {
        setUnitIdx(unitIdx + 1);
        setMode(null);
        setExistingId(null);
        setDraft(blankDraft());
        setLabelTouched(false);
        setStep("experience");
        return;
      }
      setStep("done");
      return;
    }
    setUnits([u]);
    setStep("done");
  };

  const finalUnits = (): BagUnitConfig[] => {
    if (ownership === "personal" && qty > 1) {
      if (multi === "later") return Array.from({ length: qty }, () => ({ ownership: "personal", identityMode: "later" }));
      if (multi === "each") return units;
    }
    return Array.from({ length: qty }, () => ({ ...units[0] }));
  };

  const commit = () => {
    if (!size) {
      setErrors({ size: "Select a size." });
      return;
    }
    if (editing) {
      setUnit(editing.id, editUnit, units[0]);
      useStore.getState().setBagSize(editing.id, size);
      toast({ title: "Personalization updated", body: p.name });
      router.push("/bag");
      return;
    }
    const list = finalUnits();
    // "same" with a new identity: link units 2..n to unit 1 so one identity is created and shared
    const id = `bag_${Math.random().toString(36).slice(2, 9)}`;
    const linked = list.map((u, i) => (i > 0 && multi === "same" && list[0].identityMode === "new" && u.ownership === "personal" ? { ownership: "personal" as const, identityMode: "same" as const, sameAsKey: `${id}:0` } : u));
    useStore.setState((s) => ({ bag: [...s.bag, { id, productSlug: p.slug, size, qty, units: linked }], bagOpen: true }));
    void addToBag;
  };

  const stepsFor: Step[] = ownership === "gift" ? ["for", "gift", "done"] : mode === "new" ? ["for", "experience", "content", "done"] : ["for", "experience", "done"];
  const stepIndex = Math.max(0, stepsFor.indexOf(step));
  // Direction follows the user's mental model: forward enters from the right, back from the left.
  const pos = stepIndex * 100 + unitIdx;
  const { dir } = useDirection(pos);

  return (
    <div className="min-h-dvh pt-16 md:pt-[72px]">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.8fr)]">
        <div className="wrap max-w-none py-10 lg:px-14 lg:py-14">
          <div className="mx-auto max-w-[620px]">
            {/* product summary */}
            <div className="flex items-center gap-4 border border-[#1f1f1f] p-3">
              <div className="w-16 shrink-0">
                <Garment product={p} view="back" className="w-full" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="eyebrow">QROOK Studio{editing ? " · Editing bag item" : ""}</p>
                <p className="mt-1 text-[14px]">{p.name}</p>
                <p className="mt-0.5 flex items-center gap-2 text-[12px] text-silver">
                  <Swatch garment={p.garment} qr={p.qrColor} size={11} /> {p.qrLabel} · {size ? `Size ${size}` : "Size not selected"} · {eur(p.price * qty)}
                </p>
              </div>
              {!editing && (
                <select aria-label="Change garment" value={slug} onChange={(e) => setSlug(e.target.value)} className="hidden bg-transparent text-[11px] uppercase tracking-[0.16em] text-silver outline-none sm:block [&>option]:bg-[#111]">
                  {PRODUCTS.map((x) => (
                    <option key={x.slug} value={x.slug}>
                      {x.short}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* progress */}
            <div className="mt-8 flex items-center gap-2" aria-hidden>
              {stepsFor.map((s, i) => (
                <span key={s} className="h-[2px] flex-1 overflow-hidden bg-[#222]">
                  <motion.span className="block h-full origin-left bg-ivory" initial={false} animate={{ scaleX: i <= stepIndex ? 1 : 0 }} transition={{ duration: 0.4, ease: EASE_IN_OUT }} />
                </span>
              ))}
            </div>
            {qty > 1 && multi === "each" && ownership === "personal" && step !== "done" && step !== "for" && (
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.18em] text-champagne">
                Garment {unitIdx + 1} of {qty}
              </p>
            )}

            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.div
                key={step + unitIdx}
                custom={dir}
                variants={{
                  enter: (d: number) => ({ opacity: 0, x: 20 * d, filter: "blur(4px)" }),
                  center: { opacity: 1, x: 0, filter: "blur(0px)", transition: { duration: 0.26, ease: EASE_OUT } },
                  exit: (d: number) => ({ opacity: 0, x: -12 * d, filter: "blur(4px)", transition: { duration: 0.12, ease: EASE_OUT } }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                className="mt-10"
              >
                {step === "for" && (
                  <section>
                    <h1 className="display text-4xl md:text-5xl">Who is this QROOK for?</h1>
                    <div className="mt-10 grid gap-3 sm:grid-cols-2">
                      <Choice icon={<UserIcon size={18} strokeWidth={1.3} />} title="For myself" body="Create or connect your own digital identity." active={ownership === "personal"} onClick={() => { setOwnership("personal"); setStep("experience"); }} />
                      <Choice icon={<Gift size={18} strokeWidth={1.3} />} title="It's a gift" body="They receive a private activation card and make it their own." active={ownership === "gift"} onClick={() => { setOwnership("gift"); setStep("gift"); }} />
                    </div>
                    <div className="mt-10 grid gap-6 sm:grid-cols-[1fr_auto]">
                      <div>
                        <p className="label">Size</p>
                        <SizeSelector value={size} onChange={(s) => { setSize(s); setErrors({}); }} stock={p.stock} compact />
                        {errors.size && <p className="mt-2 text-[12px] text-bad">{errors.size}</p>}
                      </div>
                      {!editing && (
                        <div>
                          <p className="label">Quantity</p>
                          <QuantitySelector small value={qty} onChange={setQty} />
                        </div>
                      )}
                    </div>
                    <p className="mt-10 text-[12px] text-muted">
                      Ordering for a company, team or event? <Link href="/teams" className="text-silver underline underline-offset-4 hover:text-ivory">Explore QROOK Teams</Link>
                    </p>
                  </section>
                )}

                {step === "experience" && (
                  <section>
                    <h1 className="display text-4xl md:text-5xl">Your digital experience.</h1>
                    <p className="mt-3 text-[14px] text-silver">What should people see when they scan this garment? You can change it at any time.</p>
                    {qty > 1 && unitIdx === 0 && !editing && (
                      <div className="mt-8 border border-[#1f1f1f] p-4">
                        <p className="label flex items-center gap-2"><Layers size={12} /> {qty} garments</p>
                        <div className="mt-2 grid gap-2 sm:grid-cols-3">
                          {([["same", "Same identity for all"], ["each", "Customize each"], ["later", "Customize later"]] as const).map(([k, l]) => (
                            <button key={k} onClick={() => { setMulti(k); if (k === "later") { setMode("later"); } }} className={cn("border px-3 py-2.5 text-left text-[12px] transition-colors", multi === k ? "border-ivory text-ivory" : "border-[#2a2a2a] text-silver hover:text-ivory")}>
                              {l}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="mt-8 grid gap-3">
                      <Choice icon={<Sparkles size={18} strokeWidth={1.3} />} title="Create a new digital identity" body="Name, destination, photo and theme. Takes under a minute." active={mode === "new"} onClick={() => setMode("new")} />
                      <Choice
                        icon={<UserIcon size={18} strokeWidth={1.3} />}
                        title="Use an existing identity"
                        body={user ? `${identities.length} identities in your account` : "Sign in to use an identity you already have."}
                        active={mode === "existing"}
                        disabled={!user || identities.length === 0}
                        onClick={() => setMode("existing")}
                      />
                      <Choice icon={<Clock size={18} strokeWidth={1.3} />} title="Personalize later" body="The garment ships unconfigured. Set it up from My QROOK whenever you are ready." active={mode === "later"} onClick={() => setMode("later")} />
                    </div>
                    {!user && (
                      <p className="mt-4 text-[12px] text-muted">
                        Returning customer? <Link href={`/login?next=${encodeURIComponent(`/customize?product=${slug}${size ? `&size=${size}` : ""}&qty=${qty}`)}`} className="text-silver underline underline-offset-4">Sign in</Link> to reuse your identities.
                      </p>
                    )}
                    <AnimatePresence>
                      {mode === "existing" && user && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE_IN_OUT }} className="overflow-hidden">
                          <div className="mt-4 grid gap-2">
                            {identities.map((i) => (
                              <button key={i.id} onClick={() => setExistingId(i.id)} className={cn("flex items-center justify-between border px-4 py-3 text-left transition-colors", existingId === i.id ? "border-champagne" : "border-[#252525] hover:border-[#444]")}>
                                <span>
                                  <span className="block text-[14px]">{i.name}</span>
                                  <span className="block text-[12px] text-muted">{i.displayName} · {i.primaryLabel}</span>
                                </span>
                                {existingId === i.id && <Check size={15} className="text-champagne" />}
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <Nav
                      onBack={() => (unitIdx > 0 ? (setUnitIdx(unitIdx - 1), setStep("experience")) : setStep("for"))}
                      nextLabel={mode === "new" ? "Continue" : "Review"}
                      disabled={!mode || (mode === "existing" && !existingId)}
                      onNext={() => (mode === "new" ? setStep("content") : finishUnit())}
                    />
                  </section>
                )}

                {step === "content" && (
                  <section>
                    <h1 className="display text-4xl md:text-5xl">Make it yours.</h1>
                    <div className="mt-8 grid gap-7">
                      <div>
                        <p className="label">Template</p>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                          {(Object.keys(TEMPLATES) as TemplateKey[]).map((t) => (
                            <button key={t} onClick={() => setDraft({ ...draft, template: t })} className={cn("border px-2 py-2.5 text-[11px] transition-colors", draft.template === t ? "border-ivory text-ivory" : "border-[#2a2a2a] text-silver hover:text-ivory")}>
                              {TEMPLATES[t].label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <Field label="Display name" id="dn" error={errors.displayName}>
                        <input id="dn" className="field" value={draft.displayName} maxLength={40} placeholder="How you want to be known" onChange={(e) => setDraft({ ...draft, displayName: e.target.value })} />
                      </Field>
                      <Field label="Destination URL" id="url" error={errors.primaryUrl} hint={urlCheck?.ok ? `Detected: ${dest.name} · ${urlCheck.url!.hostname.replace(/^www\./, "")}` : "Instagram, LinkedIn, Spotify, YouTube, a portfolio or any website."}>
                        <input id="url" className="field font-mono text-[14px]" value={draft.primaryUrl} inputMode="url" autoCapitalize="none" autoCorrect="off" placeholder="instagram.com/yourname" onChange={(e) => setDraft({ ...draft, primaryUrl: e.target.value })} onBlur={() => draft.primaryUrl && setErrors((x) => ({ ...x, primaryUrl: validUrl(draft.primaryUrl).error ?? "" }))} />
                      </Field>
                      <Field label="Button label" id="lbl" hint={labelTouched ? undefined : "Suggested automatically from your destination."}>
                        <input id="lbl" className="field" value={draft.primaryLabel} maxLength={32} placeholder="Visit website" onChange={(e) => { setLabelTouched(true); setDraft({ ...draft, primaryLabel: e.target.value }); }} />
                      </Field>
                      <Field label="Short description (optional)" id="bio">
                        <textarea id="bio" className="field resize-none" rows={2} maxLength={120} value={draft.bio} placeholder="Entrepreneur. Creator. Explorer." onChange={(e) => setDraft({ ...draft, bio: e.target.value })} />
                      </Field>
                      <div>
                        <p className="label">Profile photograph (optional)</p>
                        <div className="flex items-center gap-4">
                          <label className="flex cursor-pointer items-center gap-2 border border-[#2a2a2a] px-4 py-2.5 text-[12px] text-silver transition-colors hover:text-ivory">
                            <ImagePlus size={14} /> {draft.avatar ? "Replace photo" : "Upload photo"}
                            <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setDraft({ ...draft, avatar: await fileToDataUrl(f) }); }} />
                          </label>
                          {draft.avatar && (
                            <button onClick={() => setDraft({ ...draft, avatar: undefined })} className="flex items-center gap-1.5 text-[12px] text-muted hover:text-ivory">
                              <Trash2 size={12} /> Remove
                            </button>
                          )}
                        </div>
                        <p className="mt-1.5 text-[11px] text-muted">Stays in this browser. Nothing is uploaded.</p>
                      </div>
                      <div>
                        <p className="label">Theme</p>
                        <div className="flex flex-wrap gap-2">
                          {(Object.keys(THEMES) as ThemeKey[]).map((t) => (
                            <button key={t} onClick={() => setDraft({ ...draft, theme: t })} className={cn("flex items-center gap-2 border px-3 py-2 text-[12px] transition-colors", draft.theme === t ? "border-ivory" : "border-[#2a2a2a] text-silver hover:text-ivory")}>
                              <span className="h-3.5 w-3.5 border border-[#444]" style={{ background: THEMES[t].bg }} /> {THEMES[t].label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="label">Accent</p>
                        <div className="flex flex-wrap gap-2">
                          {ACCENTS.map((a) => (
                            <button key={a.key} aria-label={a.label} aria-pressed={draft.accent === a.hex} onClick={() => setDraft({ ...draft, accent: a.hex })} className={cn("h-8 w-8 rounded-full border-2 transition-transform duration-150 active:scale-90", draft.accent === a.hex ? "border-ivory" : "border-transparent")} style={{ background: a.hex }} />
                          ))}
                        </div>
                      </div>
                    </div>
                    <Nav onBack={() => setStep("experience")} nextLabel="Review" onNext={() => validateContent() && finishUnit()} />
                  </section>
                )}

                {step === "gift" && (
                  <section>
                    <h1 className="display text-4xl md:text-5xl">A gift, presented properly.</h1>
                    <p className="mt-3 text-[14px] text-silver">Your recipient receives a private activation card inside the box. They claim the garment and create their own identity. You keep the order history, never control of their page.</p>
                    <div className="mt-8 grid gap-7">
                      <Field label="Recipient's first name" id="rn" error={errors.recipientName}>
                        <input id="rn" className="field" value={gift.recipientName} maxLength={30} placeholder="Sara" onChange={(e) => setGift({ ...gift, recipientName: e.target.value })} />
                      </Field>
                      <Field label="Personal message (optional)" id="msg" hint={`${gift.message.length}/200 · Printed on the message card`}>
                        <textarea id="msg" className="field resize-none" rows={3} maxLength={200} value={gift.message} placeholder="For every room you walk into." onChange={(e) => setGift({ ...gift, message: e.target.value })} />
                      </Field>
                      <div>
                        <p className="label">Presentation</p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {GIFT_PRESENTATIONS.map((g) => (
                            <button key={g.id} onClick={() => setGift({ ...gift, presentation: g.id })} className={cn("border p-4 text-left transition-colors", gift.presentation === g.id ? "border-ivory" : "border-[#2a2a2a] hover:border-[#555]")}>
                              <span className="flex justify-between text-[14px]">
                                {g.label} <span className="tabular text-silver">{g.price ? `+${eur(g.price)}` : "Included"}</span>
                              </span>
                              <span className="mt-1 block text-[12px] text-muted">{g.note}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                      {!editing && (
                        <div className="grid gap-6 sm:grid-cols-[1fr_auto]">
                          <div>
                            <p className="label">Size</p>
                            <SizeSelector value={size} onChange={(s) => { setSize(s); setErrors({}); }} stock={p.stock} compact />
                            {errors.size && <p className="mt-2 text-[12px] text-bad">{errors.size}</p>}
                          </div>
                          <div>
                            <p className="label">Quantity</p>
                            <QuantitySelector small value={qty} onChange={setQty} />
                          </div>
                        </div>
                      )}
                    </div>
                    <Nav
                      onBack={() => setStep("for")}
                      nextLabel="Review"
                      onNext={() => {
                        if (!gift.recipientName.trim()) return setErrors({ recipientName: "Add the recipient's name for the message card." });
                        if (!size) return setErrors({ size: "Select a size." });
                        setErrors({});
                        finishUnit();
                      }}
                    />
                  </section>
                )}

                {step === "done" && (
                  <section>
                    <div className="flex items-center gap-3 text-champagne">
                      <motion.span initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.4, ease: EASE_OUT }} className="grid h-8 w-8 place-items-center rounded-full border border-champagne">
                        <Check size={14} />
                      </motion.span>
                      <span className="text-[11px] uppercase tracking-[0.22em]">Ready</span>
                    </div>
                    <h1 className="display mt-6 text-4xl md:text-5xl">{ownership === "gift" ? `A QROOK for ${gift.recipientName}.` : "Your QROOK is ready."}</h1>
                    <ul className="mt-8 divide-y divide-[#1f1f1f] border-y border-[#1f1f1f] text-[13px]">
                      <Row k="Garment" v={`${p.name} · ${size ?? "—"}${qty > 1 ? ` · ×${qty}` : ""}`} />
                      <Row k="Ownership" v={ownership === "gift" ? "Gift" : "Personal"} />
                      {ownership === "gift" ? (
                        <>
                          <Row k="Presentation" v={gift.presentation === "atelier" ? "Atelier presentation" : "Signature box"} />
                          <Row k="Message" v={gift.message || "No message"} />
                          <Row k="Identity" v="Recipient creates their own" />
                        </>
                      ) : (
                        <Row
                          k="Identity"
                          v={
                            qty > 1 && multi === "later"
                              ? "Personalize later"
                              : qty > 1 && multi === "each"
                                ? `${qty} individually configured`
                                : mode === "new"
                                  ? `New · ${draft.displayName || "Untitled"}${qty > 1 ? " · shared by all" : ""}`
                                  : mode === "existing"
                                    ? `${identities.find((i) => i.id === existingId)?.name ?? "Existing"}${qty > 1 ? " · shared by all" : ""}`
                                    : "Personalize later"
                          }
                        />
                      )}
                    </ul>
                    {!size && <p className="mt-4 text-[12px] text-bad">Select a size before adding to bag.</p>}
                    <div className="mt-8 grid gap-2 sm:grid-cols-2">
                      <button className="btn btn-primary sm:col-span-2" onClick={commit} disabled={!size}>
                        {editing ? "Save changes" : "Add to shopping bag"}
                      </button>
                      <Link href={`/product/${p.slug}`} className="btn btn-ghost">
                        Back to product
                      </Link>
                      <Link href="/shop" className="btn btn-ghost">
                        Personalize another
                      </Link>
                    </div>
                  </section>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* live preview */}
        <aside className="border-t border-[#1a1a1a] bg-[#0c0c0c] py-12 lg:sticky lg:top-[72px] lg:h-[calc(100dvh-72px)] lg:border-l lg:border-t-0 lg:py-0">
          <div className="flex h-full flex-col items-center justify-center gap-6">
            <p className="eyebrow">Live preview</p>
            {ownership === "gift" ? (
              <GiftCardPreview name={gift.recipientName} message={gift.message} presentation={gift.presentation} />
            ) : mode === "later" ? (
              <PhoneFrame scale={0.9}>
                <div className="flex min-h-full flex-col items-center justify-center bg-obsidian px-8 text-center">
                  <QSymbol size={26} />
                  <p className="display mt-8 text-3xl">A new identity awaits.</p>
                  <p className="mt-3 text-[12px] text-silver">This is what visitors see until you personalize your garment.</p>
                </div>
              </PhoneFrame>
            ) : (
              <PhoneFrame scale={0.9}>
                <PublicIdentity identity={preview} preview animate={false} productLabel={`${p.name} · Preview`} />
              </PhoneFrame>
            )}
            <PrototypeNote className="max-w-[300px]">The live page updates instantly. QROOK branding always remains visible.</PrototypeNote>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Choice({ icon, title, body, active, onClick, disabled }: { icon: React.ReactNode; title: string; body: string; active: boolean; onClick: () => void; disabled?: boolean }) {
  return (
    <button disabled={disabled} onClick={onClick} aria-pressed={active} className={cn("group flex items-start gap-4 border p-5 text-left transition-[border-color,background-color,transform] duration-200 active:scale-[0.99] disabled:opacity-40", active ? "border-ivory bg-[#121212]" : "border-[#252525] hover:border-[#555]")}>
      <span className={cn("mt-0.5", active ? "text-champagne" : "text-silver")}>{icon}</span>
      <span>
        <span className="block text-[15px]">{title}</span>
        <span className="mt-1 block text-[13px] leading-relaxed text-silver">{body}</span>
      </span>
    </button>
  );
}

function Nav({ onBack, onNext, nextLabel, disabled }: { onBack: () => void; onNext: () => void; nextLabel: string; disabled?: boolean }) {
  return (
    <div className="mt-10 flex items-center justify-between">
      <button onClick={onBack} className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-silver hover:text-ivory">
        <ArrowLeft size={13} /> Back
      </button>
      <button className="btn btn-primary" disabled={disabled} onClick={onNext}>
        {nextLabel}
      </button>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <li className="grid grid-cols-[120px_1fr] py-3">
      <span className="text-muted">{k}</span>
      <span>{v}</span>
    </li>
  );
}

export function GiftCardPreview({ name, message, presentation }: { name: string; message: string; presentation: string }) {
  return (
    <div className="relative h-[420px] w-[320px]">
      <div className="absolute left-0 top-6 h-[300px] w-[250px] bg-[#050505] shadow-[0_40px_80px_rgba(0,0,0,.6)]">
        <div className="absolute inset-0 grid place-items-center">
          <QSymbol size={40} color="#262626" />
        </div>
        {presentation === "atelier" && <div className="absolute inset-y-0 left-1/2 w-[6px] -translate-x-1/2 bg-[#8c7a5c]/70" />}
      </div>
      <motion.div initial={{ rotate: 0, y: 10, opacity: 0 }} animate={{ rotate: -4, y: 0, opacity: 1 }} transition={{ duration: 0.6, ease: EASE_OUT }} className="absolute right-0 top-[150px] w-[200px] bg-stone p-5 text-obsidian shadow-[0_20px_40px_rgba(0,0,0,.45)]">
        <p className="text-[9px] uppercase tracking-[0.24em] text-[#6b665c]">For {name || "…"}</p>
        <p className="display mt-3 text-[17px] leading-snug">{message || "Your message appears here."}</p>
      </motion.div>
      <motion.div initial={{ rotate: 0, y: 10, opacity: 0 }} animate={{ rotate: 5, y: 0, opacity: 1 }} transition={{ duration: 0.6, delay: 0.08, ease: EASE_OUT }} className="absolute bottom-0 left-8 w-[180px] bg-[#111] p-4 text-ivory shadow-[0_20px_40px_rgba(0,0,0,.5)] ring-1 ring-[#2a2a2a]">
        <QSymbol size={12} color="#B9A17A" />
        <p className="display mt-3 text-[16px]">This one is yours.</p>
        <p className="text-[9px] uppercase tracking-[0.2em] text-silver">Claim your identity.</p>
        <p className="mt-3 font-mono text-[9px] text-muted">Private activation code inside</p>
      </motion.div>
    </div>
  );
}

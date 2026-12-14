"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2, Check } from "lucide-react";
import { useStore } from "@/lib/store";
import { ACCENTS, TEMPLATES, THEMES, getProduct } from "@/lib/catalog";
import type { Garment, Identity, IdentityLink, TemplateKey, ThemeKey } from "@/lib/types";
import { PhoneFrame, PublicIdentity } from "@/components/identity/PublicIdentity";
import { Field, PrototypeNote } from "@/components/ui/bits";
import { Garment as GarmentArt } from "@/components/brand/Garment";
import { Body, PageHead } from "./Shell";
import { cn, detectDestination, fileToDataUrl, uid, validUrl } from "@/lib/utils";

type Draft = Omit<Identity, "id" | "ownerType" | "ownerId" | "updatedAt">;

const blank = (): Draft => ({ name: "", template: "personal", displayName: "", bio: "", primaryUrl: "", primaryLabel: "", links: [], theme: "obsidian", accent: "#B9A17A" });

export function IdentityEditor({
  identityId,
  ownerType,
  ownerId,
  garments,
  backHref,
  preselect,
}: {
  identityId?: string;
  ownerType: "user" | "workspace";
  ownerId: string;
  garments: Garment[];
  backHref: string;
  preselect?: string | null;
}) {
  const router = useRouter();
  const existing = useStore((s) => (identityId ? s.identities.find((i) => i.id === identityId) : undefined));
  const create = useStore((s) => s.createIdentity);
  const update = useStore((s) => s.updateIdentity);
  const assign = useStore((s) => s.assignIdentity);
  const toast = useStore((s) => s.toast);
  const [d, setD] = useState<Draft>(() => (existing ? { ...existing, links: existing.links.map((l) => ({ ...l })) } : blank()));
  const [labelTouched, setLabelTouched] = useState(!!existing);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const initialAssigned = useMemo(() => garments.filter((g) => identityId && g.identityId === identityId).map((g) => g.id), [garments, identityId]);
  const [assigned, setAssigned] = useState<string[]>(() => (preselect ? [...initialAssigned, preselect] : initialAssigned));

  useEffect(() => {
    if (!labelTouched) setD((x) => ({ ...x, primaryLabel: x.primaryUrl ? detectDestination(x.primaryUrl).label : "" }));
  }, [d.primaryUrl, labelTouched]);

  if (identityId && !existing)
    return (
      <Body>
        <p className="text-silver">Identity not found. <Link href={backHref} className="underline">Back</Link></p>
      </Body>
    );

  const setLink = (id: string, patch: Partial<IdentityLink>) => setD({ ...d, links: d.links.map((l) => (l.id === id ? { ...l, ...patch } : l)) });
  const move = (i: number, dir: -1 | 1) => {
    const l = [...d.links];
    const j = i + dir;
    if (j < 0 || j >= l.length) return;
    [l[i], l[j]] = [l[j], l[i]];
    setD({ ...d, links: l });
  };

  const save = () => {
    const e: Record<string, string> = {};
    if (!d.name.trim()) e.name = "Give this identity a private label, such as Social.";
    if (!d.displayName.trim() && d.template !== "minimal") e.displayName = "Add the name visitors will see.";
    const u = validUrl(d.primaryUrl);
    if (!u.ok) e.primaryUrl = u.error!;
    d.links.forEach((l) => {
      if (!l.label.trim()) e[`ll_${l.id}`] = "Add a label.";
      if (!l.url.startsWith("/")) {
        const r = validUrl(l.url);
        if (!r.ok) e[`lu_${l.id}`] = r.error!;
      }
    });
    setErrors(e);
    if (Object.keys(e).length) {
      toast({ title: "Check the highlighted fields", tone: "error" });
      return;
    }
    const clean = {
      ...d,
      primaryUrl: u.url!.toString(),
      primaryLabel: d.primaryLabel || detectDestination(d.primaryUrl).label,
      links: d.links.map((l) => ({ ...l, url: l.url.startsWith("/") ? l.url : validUrl(l.url).url!.toString() })),
    };
    let id = identityId;
    if (existing) update(existing.id, clean);
    else id = create(ownerType, ownerId, clean).id;
    const removed = initialAssigned.filter((g) => !assigned.includes(g));
    const added = assigned.filter((g) => !initialAssigned.includes(g));
    if (added.length) assign(added, id!);
    if (removed.length) assign(removed, null);
    const n = assigned.length;
    toast({ title: existing ? "Identity saved" : "Identity created", body: n ? `${n} connected ${n === 1 ? "garment" : "garments"} updated instantly.` : "Connect it to a garment whenever you like." });
    router.push(backHref);
  };

  const dest = detectDestination(d.primaryUrl);
  const urlOk = d.primaryUrl ? validUrl(d.primaryUrl) : null;

  return (
    <>
      <PageHead eyebrow="Digital identity" title={existing ? existing.name : "New identity"}>
        <Link href={backHref} className="btn btn-ghost btn-sm">Cancel</Link>
        <button className="btn btn-primary btn-sm" onClick={save}>{existing ? "Save changes" : "Create identity"}</button>
      </PageHead>
      <div className="grid xl:grid-cols-[minmax(0,1fr)_420px]">
        <Body className="max-w-3xl space-y-9">
          <Field label="Private label" id="iname" error={errors.name} hint="Only you see this. For example: Social, Professional, Business.">
            <input id="iname" className="field" value={d.name} maxLength={32} onChange={(e) => setD({ ...d, name: e.target.value })} />
          </Field>
          <div>
            <p className="label">Template</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {(Object.keys(TEMPLATES) as TemplateKey[]).map((t) => (
                <button key={t} onClick={() => setD({ ...d, template: t })} title={TEMPLATES[t].note} className={cn("border px-2 py-3 text-[12px] transition-colors", d.template === t ? "border-ivory text-ivory" : "border-[#2a2a2a] text-silver hover:text-ivory")}>
                  {TEMPLATES[t].label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[12px] text-muted">{TEMPLATES[d.template].note}</p>
          </div>
          <div className="grid gap-8 sm:grid-cols-[auto_1fr]">
            <div>
              <p className="label">Photo</p>
              <div className="flex items-center gap-3">
                <label className="grid h-16 w-16 cursor-pointer place-items-center overflow-hidden rounded-full border border-[#333] text-silver transition-colors hover:text-ivory">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {d.avatar ? <img src={d.avatar} alt="" className="h-full w-full object-cover" /> : <ImagePlus size={16} />}
                  <input type="file" accept="image/*" className="sr-only" aria-label="Upload photo" onChange={async (e) => { const f = e.target.files?.[0]; if (f) setD({ ...d, avatar: await fileToDataUrl(f) }); }} />
                </label>
                {d.avatar && <button onClick={() => setD({ ...d, avatar: undefined })} className="text-[12px] text-muted hover:text-ivory">Remove</button>}
              </div>
            </div>
            <Field label="Display name" id="idn" error={errors.displayName}>
              <input id="idn" className="field" value={d.displayName} maxLength={40} onChange={(e) => setD({ ...d, displayName: e.target.value })} />
            </Field>
          </div>
          <Field label="Bio" id="ibio" hint={`${d.bio.length}/140`}>
            <textarea id="ibio" rows={2} maxLength={140} className="field resize-none" value={d.bio} onChange={(e) => setD({ ...d, bio: e.target.value })} />
          </Field>
          <div className="grid gap-8 sm:grid-cols-2">
            <Field label="Main URL" id="iurl" error={errors.primaryUrl} hint={urlOk?.ok ? `Detected: ${dest.name}` : "http or https only"}>
              <input id="iurl" className="field font-mono text-[14px]" inputMode="url" autoCapitalize="none" value={d.primaryUrl} onChange={(e) => setD({ ...d, primaryUrl: e.target.value })} />
            </Field>
            <Field label="Button label" id="ilbl" hint={labelTouched ? undefined : "Suggested from your destination"}>
              <input id="ilbl" className="field" value={d.primaryLabel} maxLength={32} onChange={(e) => { setLabelTouched(true); setD({ ...d, primaryLabel: e.target.value }); }} />
            </Field>
          </div>
          {d.template !== "minimal" && (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <p className="label mb-0">Additional links</p>
                <button disabled={d.links.length >= 4} onClick={() => setD({ ...d, links: [...d.links, { id: uid("l"), label: "", url: "" }] })} className="flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-silver hover:text-ivory disabled:opacity-30">
                  <Plus size={12} /> Add link
                </button>
              </div>
              {d.links.length === 0 && <p className="text-[13px] text-muted">Up to four secondary links. The main destination stays the focus.</p>}
              <ul className="space-y-2">
                {d.links.map((l, i) => (
                  <li key={l.id} className="grid grid-cols-[1fr_auto] gap-2 border border-[#1f1f1f] p-3 sm:grid-cols-[1fr_1.4fr_auto]">
                    <div>
                      <input aria-label="Link label" className="field-box" placeholder="Label" value={l.label} onChange={(e) => setLink(l.id, { label: e.target.value })} />
                      {errors[`ll_${l.id}`] && <p className="mt-1 text-[11px] text-bad">{errors[`ll_${l.id}`]}</p>}
                    </div>
                    <div className="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto">
                      <input aria-label="Link URL" className="field-box font-mono text-[13px]" placeholder="https://" value={l.url} onChange={(e) => setLink(l.id, { url: e.target.value })} />
                      {errors[`lu_${l.id}`] && <p className="mt-1 text-[11px] text-bad">{errors[`lu_${l.id}`]}</p>}
                    </div>
                    <div className="flex items-start gap-0.5">
                      <button aria-label="Move up" onClick={() => move(i, -1)} disabled={i === 0} className="p-2 text-silver hover:text-ivory disabled:opacity-25"><ArrowUp size={13} /></button>
                      <button aria-label="Move down" onClick={() => move(i, 1)} disabled={i === d.links.length - 1} className="p-2 text-silver hover:text-ivory disabled:opacity-25"><ArrowDown size={13} /></button>
                      <button aria-label="Remove link" onClick={() => setD({ ...d, links: d.links.filter((x) => x.id !== l.id) })} className="p-2 text-silver hover:text-bad"><Trash2 size={13} /></button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="grid gap-8 sm:grid-cols-2">
            <div>
              <p className="label">Theme</p>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(THEMES) as ThemeKey[]).map((t) => (
                  <button key={t} onClick={() => setD({ ...d, theme: t })} className={cn("flex items-center gap-2 border px-3 py-2.5 text-[12px] transition-colors", d.theme === t ? "border-ivory" : "border-[#2a2a2a] text-silver hover:text-ivory")}>
                    <span className="h-4 w-4 border border-[#444]" style={{ background: THEMES[t].bg }} /> {THEMES[t].label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="label">Accent · approved palette</p>
              <div className="flex flex-wrap gap-2">
                {ACCENTS.map((a) => (
                  <button key={a.key} aria-label={a.label} aria-pressed={d.accent === a.hex} title={a.label} onClick={() => setD({ ...d, accent: a.hex })} className={cn("h-8 w-8 rounded-full border-2 transition-transform duration-150 active:scale-90", d.accent === a.hex ? "border-ivory" : "border-transparent")} style={{ background: a.hex }} />
                ))}
              </div>
            </div>
          </div>
          {garments.length > 0 && (
            <div>
              <p className="label">Connected garments</p>
              <p className="mb-3 text-[12px] text-muted">Editing this identity updates every connected garment&apos;s public page.</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {garments.slice(0, 24).map((g) => {
                  const on = assigned.includes(g.id);
                  const p = getProduct(g.productSlug)!;
                  return (
                    <button key={g.id} aria-pressed={on} onClick={() => setAssigned((a) => (on ? a.filter((x) => x !== g.id) : [...a, g.id]))} className={cn("relative flex items-center gap-2 border p-2 text-left transition-colors", on ? "border-champagne" : "border-[#222] hover:border-[#444]")}>
                      <div className="w-10 shrink-0"><GarmentArt product={p} view="back" seed={g.code} className="w-full" /></div>
                      <span className="min-w-0 text-[11px]"><span className="block truncate text-ivory">{p.short} · {g.size}</span><span className="block truncate font-mono text-muted">/s/{g.code}</span></span>
                      {on && <Check size={12} className="absolute right-1.5 top-1.5 text-champagne" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          <PrototypeNote>QROOK pages use curated templates rather than a free-form builder, so every public experience keeps the same quality.</PrototypeNote>
        </Body>
        <aside className="border-t border-[#191919] bg-[#0b0b0b] py-10 xl:sticky xl:top-0 xl:h-dvh xl:border-l xl:border-t-0">
          <div className="flex h-full flex-col items-center justify-center gap-4">
            <p className="eyebrow">Live preview</p>
            <PhoneFrame scale={0.86}>
              <PublicIdentity identity={{ ...d, primaryLabel: d.primaryLabel || dest.label }} preview animate={false} />
            </PhoneFrame>
          </div>
        </aside>
      </div>
    </>
  );
}

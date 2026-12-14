"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { useStore } from "@/lib/store";
import { getProduct } from "@/lib/catalog";
import { PublicIdentity } from "./PublicIdentity";
import { QSymbol } from "@/components/brand/Symbol";
import { Modal } from "@/components/ui/Modal";
import { EASE_OUT } from "@/components/ui/motion";
import { Spinner } from "@/components/ui/bits";

export type ScanState = "active" | "unconfigured" | "gift" | "paused" | "invalid" | "moderated";

export function StateScreen({ title, body, cta, code, children }: { title: string; body: string; cta?: React.ReactNode; code?: string; children?: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-obsidian text-ivory">
      <div className="flex items-center justify-center gap-2 pt-10 opacity-80">
        <QSymbol size={12} />
        <span className="text-[9px] font-medium uppercase tracking-[0.42em]">QROOK</span>
      </div>
      <motion.div initial={{ opacity: 0, y: 12, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.8, ease: EASE_OUT }} className="mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center px-8 text-center">
        <QSymbol size={34} color="#3a3a3a" />
        <h1 className="display mt-10 text-[40px] leading-[1.02]">{title}</h1>
        <p className="mt-4 text-[14px] leading-relaxed text-silver">{body}</p>
        {children}
        {cta && <div className="mt-10 w-full">{cta}</div>}
      </motion.div>
      <div className="pb-8 text-center">
        {code && <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">qrook.com/s/{code}</p>}
        <Link href="/" className="text-[10px] uppercase tracking-[0.22em] text-silver hover:text-ivory">
          Discover QROOK
        </Link>
      </div>
    </div>
  );
}

export function ScanPage({ code }: { code: string }) {
  const hydrated = useStore((s) => s.hydrated);
  const garment = useStore((s) => s.garments.find((g) => g.code === code));
  const identity = useStore((s) => (garment?.identityId ? s.identities.find((i) => i.id === garment.identityId) : undefined));
  const activation = useStore((s) => (garment ? s.activationCodes.find((a) => a.garmentId === garment.id) : undefined));
  const recordVisit = useStore((s) => s.recordVisit);
  const recordClick = useStore((s) => s.recordClick);
  const addReport = useStore((s) => s.addReport);
  const toast = useStore((s) => s.toast);
  const [report, setReport] = useState(false);
  const [reason, setReason] = useState("Misleading or fraudulent destination");
  const [detail, setDetail] = useState("");
  const [sending, setSending] = useState(false);

  // simulated session de-duplication: one valid visit per browser session
  useEffect(() => {
    if (!hydrated || !garment) return;
    const k = `qrook-visit-${code}`;
    if (!sessionStorage.getItem(k)) {
      sessionStorage.setItem(k, "1");
      recordVisit(code);
    }
  }, [hydrated, garment, code, recordVisit]);

  if (!hydrated)
    return (
      <div className="grid min-h-dvh place-items-center bg-obsidian">
        <Spinner size={20} />
      </div>
    );

  let state: ScanState = "active";
  if (!garment || garment.status === "transferred") state = "invalid";
  else if (garment.status === "pending" || (garment.intent === "gift" && !garment.ownerId)) state = activation?.redeemed ? "unconfigured" : "gift";
  else if (garment.status === "paused") state = "paused";
  else if (!identity) state = "unconfigured";
  else if (identity.moderation === "disabled") state = "moderated";

  const p = garment ? getProduct(garment.productSlug) : undefined;

  if (state === "invalid")
    return <StateScreen code={code} title="This QROOK could not be found." body="The code may be mistyped, or this garment is no longer registered. Check the address and try again." cta={<Link href="/" className="btn btn-ghost w-full">Discover QROOK</Link>} />;
  if (state === "gift")
    return (
      <StateScreen
        code={code}
        title="A gift awaits its owner."
        body="This QROOK has not been claimed yet. Its new owner will decide where it leads."
        cta={
          <div className="grid gap-2">
            <Link href="/activate" className="btn btn-primary w-full">I received this gift</Link>
            <p className="text-[11px] text-muted">You will need the private code from the activation card. The QR code itself never grants ownership.</p>
          </div>
        }
      />
    );
  if (state === "unconfigured")
    return <StateScreen code={code} title="A new identity awaits." body={`This ${p?.name ?? "QROOK"} has not been personalized yet.`} cta={<Link href="/shop" className="btn btn-ghost w-full">Discover QROOK</Link>} />;
  if (state === "paused")
    return <StateScreen code={code} title="Temporarily unavailable." body="The owner has paused this QROOK experience. Please check back later." />;
  if (state === "moderated")
    return <StateScreen code={code} title="This destination is unavailable." body="It was disabled following a content review to keep QROOK safe for everyone." />;

  return (
    <div className="min-h-dvh" style={{ background: "#090909" }}>
      <div className="mx-auto min-h-dvh max-w-[520px]">
        <PublicIdentity
          identity={identity!}
          onPrimary={() => recordClick(code)}
          onReport={() => setReport(true)}
          productLabel={p ? `${p.name} · ${garment!.serial.split("-").pop()}` : undefined}
        />
      </div>
      <Modal open={report} onClose={() => setReport(false)} title="Report this page">
        <p className="-mt-3 mb-6 text-[13px] text-silver">Reports are reviewed by the QROOK team. The owner is not told who reported.</p>
        <fieldset className="space-y-2">
          {["Misleading or fraudulent destination", "Impersonation", "Offensive content", "Spam", "Other"].map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-3 text-[14px]">
              <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} className="accent-[#B9A17A]" /> {r}
            </label>
          ))}
        </fieldset>
        <textarea aria-label="Details" className="field-box mt-5 resize-none" rows={3} placeholder="Details (optional)" value={detail} onChange={(e) => setDetail(e.target.value)} />
        <button
          className="btn btn-primary mt-6 w-full"
          disabled={sending}
          onClick={() => {
            setSending(true);
            setTimeout(() => {
              addReport(code, reason, detail);
              setSending(false);
              setReport(false);
              setDetail("");
              toast({ title: "Report received", body: "Thank you. It now appears in QROOK Operations · Content Moderation." });
            }, 700);
          }}
        >
          {sending ? <Spinner /> : "Submit report"}
        </button>
      </Modal>
    </div>
  );
}

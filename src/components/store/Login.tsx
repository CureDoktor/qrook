"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Mail, ArrowRight } from "lucide-react";
import { useStore } from "@/lib/store";
import { DEMO_EMAIL, DEMO_WORKSPACE_ID } from "@/lib/seed";
import { QSymbol } from "@/components/brand/Symbol";
import { Field, PrototypeNote, Spinner } from "@/components/ui/bits";
import { EASE_OUT } from "@/components/ui/motion";

export function MagicLinkForm({ onDone, initialEmail = "", cta = "Send magic link" }: { onDone: (email: string) => void; initialEmail?: string; cta?: string }) {
  const [email, setEmail] = useState(initialEmail);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "verifying">("idle");
  const [err, setErr] = useState("");
  return (
    <AnimatePresence mode="wait" initial={false}>
      {state === "idle" || state === "sending" ? (
        <motion.form
          key="form"
          exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
          transition={{ duration: 0.2 }}
          onSubmit={(e) => {
            e.preventDefault();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return setErr("Enter a valid email address.");
            setErr("");
            setState("sending");
            setTimeout(() => setState("sent"), 900);
          }}
          noValidate
        >
          <Field label="Email address" id="login-email" error={err}>
            <input id="login-email" type="email" autoComplete="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </Field>
          <button className="btn btn-primary mt-6 w-full" disabled={state === "sending"}>
            {state === "sending" ? <><Spinner /> Sending</> : <><Mail size={14} /> {cta}</>}
          </button>
        </motion.form>
      ) : (
        <motion.div key="sent" initial={{ opacity: 0, y: 8, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.35, ease: EASE_OUT }}>
          <p className="display text-3xl">Check your inbox.</p>
          <p className="mt-3 text-[14px] text-silver">We sent a secure sign-in link to <span className="text-ivory">{email}</span>. It expires in 15 minutes.</p>
          <div className="mt-6 border border-[#2a2a2a] p-4">
            <PrototypeNote>No email is delivered in this prototype. Complete the sign-in with the demo action.</PrototypeNote>
            <button
              className="btn btn-ghost mt-4 w-full border-champagne/60 text-champagne"
              onClick={() => {
                setState("verifying");
                setTimeout(() => onDone(email), 700);
              }}
            >
              {state === "verifying" ? <Spinner /> : "Demo · Open magic link"}
            </button>
          </div>
          <button onClick={() => setState("idle")} className="mt-4 text-[12px] text-muted underline-offset-4 hover:text-ivory hover:underline">
            Use a different email
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Login() {
  const sp = useSearchParams();
  const next = sp.get("next") || "/account";
  const router = useRouter();
  const login = useStore((s) => s.login);
  const loginDemo = useStore((s) => s.loginDemo);
  const switchWs = useStore((s) => s.switchWorkspace);
  const toast = useStore((s) => s.toast);

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-[#0c0c0c] lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_30%,#221d17,transparent_60%)]" />
        <div className="absolute inset-0 flex flex-col justify-end p-16">
          <QSymbol size={40} />
          <p className="display mt-10 max-w-md text-6xl leading-[0.95]">Your wardrobe. Your world.</p>
          <p className="mt-6 max-w-sm text-[14px] text-silver">Manage your garments, identities and analytics in one private place.</p>
        </div>
        <div className="grain absolute inset-0" />
      </div>
      <div className="flex items-center justify-center px-6 pb-16 pt-28">
        <div className="w-full max-w-sm">
          <p className="eyebrow">My QROOK</p>
          <h1 className="display mt-4 text-5xl">Sign in</h1>
          <p className="mt-3 text-[14px] text-silver">New or returning, one link is all it takes. No passwords.</p>
          <div className="mt-10">
            <MagicLinkForm
              initialEmail={sp.get("email") ?? ""}
              onDone={(email) => {
                const u = login(email);
                toast({ title: `Welcome, ${u.name}.`, body: "Signed in with a simulated magic link." });
                router.push(next);
              }}
            />
          </div>
          <div className="mt-12 border-t border-[#1f1f1f] pt-8">
            <p className="eyebrow mb-4">Prototype demo accounts</p>
            <div className="grid gap-2">
              <button
                className="flex items-center justify-between border border-[#2a2a2a] px-4 py-3 text-left transition-colors hover:border-[#555]"
                onClick={() => {
                  loginDemo();
                  toast({ title: "Welcome back, Nikola.", body: "Demo account with 4 garments and 3 identities." });
                  router.push(next);
                }}
              >
                <span>
                  <span className="block text-[14px]">Nikola · Customer</span>
                  <span className="block font-mono text-[11px] text-muted">{DEMO_EMAIL}</span>
                </span>
                <ArrowRight size={14} />
              </button>
              <button
                className="flex items-center justify-between border border-[#2a2a2a] px-4 py-3 text-left transition-colors hover:border-[#555]"
                onClick={() => {
                  loginDemo();
                  switchWs(DEMO_WORKSPACE_ID);
                  router.push(`/workspace/${DEMO_WORKSPACE_ID}`);
                }}
              >
                <span>
                  <span className="block text-[14px]">Nikola · Company administrator</span>
                  <span className="block text-[11px] text-muted">Studio North workspace</span>
                </span>
                <ArrowRight size={14} />
              </button>
              <Link href="/activate" className="flex items-center justify-between border border-[#2a2a2a] px-4 py-3 text-left transition-colors hover:border-[#555]">
                <span>
                  <span className="block text-[14px]">Gift recipient</span>
                  <span className="block text-[11px] text-muted">Claim a garment with an activation code</span>
                </span>
                <ArrowRight size={14} />
              </Link>
            </div>
            <PrototypeNote className="mt-6">Authentication is simulated and stored in this browser only. No real security is implemented.</PrototypeNote>
          </div>
        </div>
      </div>
    </div>
  );
}

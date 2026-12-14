"use client";
import { useState } from "react";
import { Field, PrototypeNote, Spinner } from "@/components/ui/bits";

export function ContactForm() {
  const [f, setF] = useState({ name: "", email: "", topic: "Order", message: "" });
  const [e, setE] = useState<Record<string, string>>({});
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  if (state === "done")
    return (
      <div className="border border-[#1f1f1f] p-8">
        <p className="display text-3xl">Thank you, {f.name.split(" ")[0]}.</p>
        <p className="mt-3 text-[14px] text-silver">A client advisor would reply to {f.email} within one business day.</p>
        <PrototypeNote className="mt-6">No message was sent.</PrototypeNote>
      </div>
    );
  return (
    <form
      noValidate
      className="grid gap-6"
      onSubmit={(ev) => {
        ev.preventDefault();
        const er: Record<string, string> = {};
        if (!f.name.trim()) er.name = "Required";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) er.email = "Enter a valid email address.";
        if (f.message.trim().length < 10) er.message = "Tell us a little more.";
        setE(er);
        if (Object.keys(er).length) return;
        setState("busy");
        setTimeout(() => setState("done"), 900);
      }}
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Name" id="cn" error={e.name}><input id="cn" className="field" value={f.name} onChange={(x) => setF({ ...f, name: x.target.value })} /></Field>
        <Field label="Email" id="ce" error={e.email}><input id="ce" type="email" className="field" value={f.email} onChange={(x) => setF({ ...f, email: x.target.value })} /></Field>
      </div>
      <Field label="Topic" id="ct">
        <select id="ct" className="field [&>option]:bg-[#111]" value={f.topic} onChange={(x) => setF({ ...f, topic: x.target.value })}>
          {["Order", "Personalization", "Gift activation", "Sizing", "Returns", "Other"].map((t) => <option key={t}>{t}</option>)}
        </select>
      </Field>
      <Field label="Message" id="cm" error={e.message}><textarea id="cm" rows={5} className="field resize-none" value={f.message} onChange={(x) => setF({ ...f, message: x.target.value })} /></Field>
      <button className="btn btn-primary w-max" disabled={state === "busy"}>{state === "busy" ? <Spinner /> : "Send message"}</button>
    </form>
  );
}

import { Reveal } from "@/components/ui/bits";

export function InfoPage({ eyebrow, title, intro, sections, children }: { eyebrow: string; title: string; intro?: string; sections?: { h: string; body: React.ReactNode }[]; children?: React.ReactNode }) {
  return (
    <div className="wrap pb-28 pt-32 md:pt-44">
      <Reveal className="max-w-3xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="display mt-4 text-5xl md:text-7xl">{title}</h1>
        {intro && <p className="mt-6 max-w-xl text-[16px] leading-relaxed text-silver">{intro}</p>}
      </Reveal>
      {sections && (
        <div className="mt-20 grid gap-px border-y border-[#1c1c1c] bg-[#1c1c1c]">
          {sections.map((s, i) => (
            <Reveal key={s.h} delay={i * 0.04} className="grid gap-4 bg-obsidian py-10 md:grid-cols-[minmax(0,1fr)_2fr]">
              <h2 className="display text-3xl">{s.h}</h2>
              <div className="max-w-2xl space-y-3 text-[14px] leading-relaxed text-silver">{s.body}</div>
            </Reveal>
          ))}
        </div>
      )}
      {children}
    </div>
  );
}

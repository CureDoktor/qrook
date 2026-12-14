import { InfoPage } from "@/components/store/InfoPage";
import { CARE } from "@/lib/catalog";
export const metadata = { title: "Care instructions" };
export default function Page() {
  return (
    <InfoPage
      eyebrow="Customer care"
      title="Care instructions"
      intro="Treated well, a QROOK keeps its structure, colour and signature for years."
      sections={[
        { h: "Washing", body: <ul className="list-inside list-disc space-y-1">{CARE.map((c) => <li key={c}>{c}</li>)}</ul> },
        { h: "The QR decoration", body: <p>The matte QR decoration is engineered for durability. QROOK is targeting up to 100 wash cycles, subject to physical validation. Washing inside out at low temperature helps preserve it.</p> },
        { h: "The embroidery", body: <p>Avoid ironing directly over the embroidered symbol. Steam from the reverse if needed.</p> },
      ]}
    />
  );
}

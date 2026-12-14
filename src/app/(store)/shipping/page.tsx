import { InfoPage } from "@/components/store/InfoPage";
import { SHIPPING_OPTIONS } from "@/lib/catalog";
export const metadata = { title: "Shipping" };
export default function Page() {
  return (
    <InfoPage
      eyebrow="Customer care"
      title="Shipping"
      intro="Every QROOK is individually prepared, personalized and inspected before it leaves the atelier."
      sections={[
        { h: "Delivery options", body: <ul className="space-y-2">{SHIPPING_OPTIONS.map((o) => <li key={o.id} className="flex justify-between border-b border-[#1c1c1c] pb-2"><span className="text-ivory">{o.label}<span className="text-muted"> · {o.eta}</span></span><span className="tabular">€{o.price}</span></li>)}</ul> },
        { h: "Production time", body: <p>Garments enter personalized production within 1–2 business days. Delivery estimates begin once your garment has passed quality control.</p> },
        { h: "Gifts and mixed orders", body: <p>Each gift is individually boxed with its message card and private activation card. In this version, one order ships to one address.</p> },
        { h: "Tracking", body: <p>Follow each stage, from production to delivery, in My QROOK under Orders.</p> },
      ]}
    />
  );
}

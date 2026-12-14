import { InfoPage } from "@/components/store/InfoPage";
import { SIZE_GUIDE } from "@/lib/catalog";
export const metadata = { title: "Size guide" };
function T({ g }: { g: "men" | "women" }) {
  return (
    <table className="tabular w-full text-left text-[14px]">
      <thead className="text-muted"><tr><th className="py-2 font-normal">Size</th><th className="font-normal">Chest</th><th className="font-normal">Length</th><th className="font-normal">Shoulder</th></tr></thead>
      <tbody>{SIZE_GUIDE[g].map((r) => <tr key={r.size} className="border-t border-[#1c1c1c]"><td className="py-2 text-ivory">{r.size}</td><td>{r.chest}</td><td>{r.length}</td><td>{r.shoulder}</td></tr>)}</tbody>
    </table>
  );
}
export default function Page() {
  return (
    <InfoPage
      eyebrow="Customer care"
      title="Size guide"
      intro="Garment measurements in centimetres, measured flat and doubled for chest."
      sections={[
        { h: "Men · Structured", body: <><T g="men" /><p className="mt-3">Structured fit with a defined shoulder. Take your usual size.</p></> },
        { h: "Women · Tailored", body: <><T g="women" /><p className="mt-3">Tailored, slightly shaped through the waist. Size up for a relaxed drape.</p></> },
      ]}
    />
  );
}

import { InfoPage } from "@/components/store/InfoPage";
export const metadata = { title: "Returns" };
export default function Page() {
  return (
    <InfoPage
      eyebrow="Customer care"
      title="Returns"
      intro="If it is not right, we will make it right."
      sections={[
        { h: "30 days", body: <p>Unworn garments may be returned within 30 days of delivery in their original packaging.</p> },
        { h: "Personalization", body: <p>Your digital identity can be changed at any time without returning anything. The physical code never changes, so a different destination is always just an edit away.</p> },
        { h: "Exchanges", body: <p>Size exchanges are processed as a new garment with a new serial number and permanent code. The original garment is retired from the registry.</p> },
        { h: "Gifts", body: <p>Gift recipients can exchange sizes before activation using the order number on the message card.</p> },
      ]}
    />
  );
}

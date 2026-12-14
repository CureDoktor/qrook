import { InfoPage } from "@/components/store/InfoPage";
export const metadata = { title: "Privacy" };
export default function Page() {
  return (
    <InfoPage
      eyebrow="Legal"
      title="Privacy"
      intro="Prototype placeholder. Final legal copy will be prepared with counsel before launch."
      sections={[
        { h: "This prototype", body: <p>All data you enter stays in this browser&apos;s local storage. Nothing is transmitted, tracked or stored on a server.</p> },
        { h: "Public pages", body: <p>QROOK public pages are designed to measure meaningful engagement without fingerprinting. Analytics shown in this prototype are simulated.</p> },
        { h: "Contact", body: <p>Questions about this document can be sent to legal@qrook.example.</p> },
      ]}
    />
  );
}

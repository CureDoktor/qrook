import { InfoPage } from "@/components/store/InfoPage";
import { ContactForm } from "@/components/store/ContactForm";
export const metadata = { title: "Contact" };
export default function Page() {
  return (
    <InfoPage eyebrow="Customer care" title="Contact" intro="Our client advisors respond within one business day.">
      <div className="mt-16 grid gap-16 md:grid-cols-[minmax(0,1fr)_1.4fr]">
        <div className="space-y-8 text-[14px] text-silver">
          <div><p className="eyebrow mb-2">Client care</p><p className="text-ivory">care@qrook.example</p><p>Monday to Friday, 9:00–18:00 CET</p></div>
          <div><p className="eyebrow mb-2">Teams and events</p><p className="text-ivory">teams@qrook.example</p></div>
          <div><p className="eyebrow mb-2">Press</p><p className="text-ivory">press@qrook.example</p></div>
        </div>
        <ContactForm />
      </div>
    </InfoPage>
  );
}

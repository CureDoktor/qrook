import { InfoPage } from "@/components/store/InfoPage";
import { Faq } from "@/components/store/Faq";
export const metadata = { title: "FAQs" };
export default function Page() {
  return (
    <InfoPage eyebrow="Customer care" title="Questions, answered.">
      <Faq />
    </InfoPage>
  );
}

import { Suspense } from "react";
import { Studio } from "@/components/studio/Studio";
export const metadata = { title: "QROOK Studio" };
export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Studio />
    </Suspense>
  );
}

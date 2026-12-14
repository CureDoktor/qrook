import { Suspense } from "react";
import { Transfer } from "@/components/store/Transfer";
export const metadata = { title: "Transfer ownership" };
export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Transfer />
    </Suspense>
  );
}

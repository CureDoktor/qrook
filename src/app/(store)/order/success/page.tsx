import { Suspense } from "react";
import { OrderSuccess } from "@/components/store/OrderSuccess";
export const metadata = { title: "Welcome to QROOK" };
export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <OrderSuccess />
    </Suspense>
  );
}

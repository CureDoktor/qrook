import { Suspense } from "react";
import { Login } from "@/components/store/Login";
export const metadata = { title: "Sign in" };
export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Login />
    </Suspense>
  );
}

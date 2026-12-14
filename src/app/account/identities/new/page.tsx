import { Suspense } from "react";
import { PersonalIdentityEditor } from "@/components/dashboard/PersonalIdentityEditor";
export const metadata = { title: "New identity" };
export default function Page() {
  return <Suspense fallback={null}><PersonalIdentityEditor /></Suspense>;
}

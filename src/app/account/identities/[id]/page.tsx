import { Suspense } from "react";
import { PersonalIdentityEditor } from "@/components/dashboard/PersonalIdentityEditor";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Suspense fallback={null}><PersonalIdentityEditor id={id} /></Suspense>;
}

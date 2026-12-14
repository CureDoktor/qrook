import { Suspense } from "react";
import { ExperienceDemo } from "@/components/identity/ExperienceDemo";
export const metadata = { title: "Experience QROOK" };
export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-obsidian" />}>
      <ExperienceDemo />
    </Suspense>
  );
}

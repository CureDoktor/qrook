import { Suspense } from "react";
import { WorkspaceIdentities } from "@/components/dashboard/WorkspaceViews";
export const metadata = { title: "Digital Identities" };
export default function Page() { return <Suspense fallback={null}><WorkspaceIdentities /></Suspense>; }

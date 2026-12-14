import { Suspense } from "react";
import { WorkspaceSettings } from "@/components/dashboard/WorkspaceViews";
export const metadata = { title: "Settings" };
export default function Page() { return <Suspense fallback={null}><WorkspaceSettings /></Suspense>; }

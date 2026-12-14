import { Suspense } from "react";
import { WorkspaceAnalytics } from "@/components/dashboard/WorkspaceViews";
export const metadata = { title: "Analytics" };
export default function Page() { return <Suspense fallback={null}><WorkspaceAnalytics /></Suspense>; }

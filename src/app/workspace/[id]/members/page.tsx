import { Suspense } from "react";
import { WorkspaceMembers } from "@/components/dashboard/WorkspaceViews";
export const metadata = { title: "Team Members" };
export default function Page() { return <Suspense fallback={null}><WorkspaceMembers /></Suspense>; }

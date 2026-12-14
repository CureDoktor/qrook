import { Suspense } from "react";
import { WorkspaceCollections } from "@/components/dashboard/WorkspaceViews";
export const metadata = { title: "Collections" };
export default function Page() { return <Suspense fallback={null}><WorkspaceCollections /></Suspense>; }

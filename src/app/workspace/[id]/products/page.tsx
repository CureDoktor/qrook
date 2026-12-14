import { Suspense } from "react";
import { WorkspaceProducts } from "@/components/dashboard/WorkspaceViews";
export const metadata = { title: "Products" };
export default function Page() { return <Suspense fallback={null}><WorkspaceProducts /></Suspense>; }

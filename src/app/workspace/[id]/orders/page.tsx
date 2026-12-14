import { Suspense } from "react";
import { WorkspaceOrders } from "@/components/dashboard/WorkspaceViews";
export const metadata = { title: "Orders" };
export default function Page() { return <Suspense fallback={null}><WorkspaceOrders /></Suspense>; }

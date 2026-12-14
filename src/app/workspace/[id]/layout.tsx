import { WorkspaceShell } from "@/components/dashboard/WorkspaceViews";
export const metadata = { title: { default: "Studio North", template: "%s — QROOK Teams" } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <WorkspaceShell>{children}</WorkspaceShell>;
}

import { AdminShell } from "@/components/dashboard/AdminViews";
export const metadata = { title: { default: "Operations", template: "%s — QROOK Operations" }, robots: { index: false } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}

import { AccountShell } from "@/components/dashboard/AccountShell";
export const metadata = { title: { default: "My QROOK", template: "%s — My QROOK" } };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <AccountShell>{children}</AccountShell>;
}

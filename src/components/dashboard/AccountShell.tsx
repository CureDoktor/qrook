"use client";

import { usePathname } from "next/navigation";
import { LayoutGrid, Shirt, Fingerprint, BarChart3, Package, KeyRound, Settings } from "lucide-react";
import { AuthGate, DashboardShell, type NavItem } from "./Shell";

const NAV: NavItem[] = [
  { href: "/account", label: "Overview", icon: LayoutGrid, exact: true, primary: true },
  { href: "/account/wardrobe", label: "My Wardrobe", icon: Shirt, primary: true },
  { href: "/account/identities", label: "Digital Identities", icon: Fingerprint, primary: true },
  { href: "/account/analytics", label: "Analytics", icon: BarChart3, primary: true },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/activate", label: "Activate a QROOK", icon: KeyRound },
  { href: "/account/settings", label: "Settings", icon: Settings },
];

export function AccountShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <AuthGate next={pathname}>
      <DashboardShell title="My QROOK" nav={NAV} current="personal">
        {children}
      </DashboardShell>
    </AuthGate>
  );
}

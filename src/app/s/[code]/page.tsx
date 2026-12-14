import { ScanPage } from "@/components/identity/ScanPage";

export const metadata = { title: "QROOK", robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return <ScanPage code={code} />;
}

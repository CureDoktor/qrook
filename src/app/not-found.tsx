import Link from "next/link";
import { QSymbol } from "@/components/brand/Symbol";
export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <QSymbol size={32} color="#3a3a3a" />
      <h1 className="display mt-10 text-5xl">This page does not exist.</h1>
      <p className="mt-3 text-[14px] text-silver">But your identity can live anywhere.</p>
      <Link href="/" className="btn btn-ghost mt-10">Return to QROOK</Link>
    </div>
  );
}

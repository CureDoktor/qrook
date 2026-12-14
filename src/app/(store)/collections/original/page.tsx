import { ShopView } from "@/components/store/ShopView";
export const metadata = { title: "Collection 001 / The Original" };
export default function Page() {
  return (
    <ShopView
      title="The Original"
      eyebrow="Collection 001"
      intro="The first QROOK collection. Six garments at one price, so the signature itself becomes the status, not the colour you choose."
    />
  );
}

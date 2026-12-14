import type { BagItem, BagUnitConfig } from "@/lib/types";

export function unitSummary(u: BagUnitConfig, bag: BagItem[]): { ownership: string; identity: string; configured: boolean } {
  if (u.ownership === "gift")
    return { ownership: "Gift", identity: u.gift?.recipientName ? `For ${u.gift.recipientName} · recipient personalizes` : "Recipient personalizes", configured: !!u.gift?.recipientName };
  switch (u.identityMode) {
    case "new":
      return { ownership: "Personal", identity: u.draft?.displayName ? `New identity · ${u.draft.displayName}` : "New identity", configured: true };
    case "existing":
      return { ownership: "Personal", identity: "Existing identity", configured: true };
    case "same": {
      const [lid, idx] = (u.sameAsKey ?? ":").split(":");
      const line = bag.find((b) => b.id === lid);
      const src = line?.units[Number(idx)];
      return { ownership: "Personal", identity: src?.draft?.displayName ? `Shared with ${src.draft.displayName}` : "Shared identity", configured: true };
    }
    default:
      return { ownership: "Personal", identity: "Personalize later", configured: false };
  }
}

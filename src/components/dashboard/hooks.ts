"use client";

import { useMemo } from "react";
import { useStore } from "@/lib/store";
import type { Garment, Identity } from "@/lib/types";

export function useMyGarments(): Garment[] {
  const userId = useStore((s) => s.session.userId);
  const garments = useStore((s) => s.garments);
  return useMemo(() => garments.filter((g) => g.ownerType === "user" && g.ownerId === userId), [garments, userId]);
}

export function useMyIdentities(): Identity[] {
  const userId = useStore((s) => s.session.userId);
  const identities = useStore((s) => s.identities);
  return useMemo(() => identities.filter((i) => i.ownerType === "user" && i.ownerId === userId), [identities, userId]);
}

export function useWorkspaceData(wsId: string) {
  const garments = useStore((s) => s.garments);
  const identities = useStore((s) => s.identities);
  const collections = useStore((s) => s.collections);
  const members = useStore((s) => s.members);
  return useMemo(
    () => ({
      garments: garments.filter((g) => g.ownerType === "workspace" && g.ownerId === wsId),
      identities: identities.filter((i) => i.ownerType === "workspace" && i.ownerId === wsId),
      collections: collections.filter((c) => c.workspaceId === wsId),
      members: members.filter((m) => m.workspaceId === wsId),
    }),
    [garments, identities, collections, members, wsId]
  );
}

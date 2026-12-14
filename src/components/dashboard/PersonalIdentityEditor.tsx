"use client";

import { useSearchParams } from "next/navigation";
import { useUser } from "@/lib/store";
import { IdentityEditor } from "./IdentityEditor";
import { useMyGarments } from "./hooks";

export function PersonalIdentityEditor({ id }: { id?: string }) {
  const user = useUser()!;
  const garments = useMyGarments();
  const pre = useSearchParams().get("garment");
  return <IdentityEditor key={id ?? "new"} identityId={id} ownerType="user" ownerId={user.id} garments={garments} backHref="/account/identities" preselect={pre} />;
}

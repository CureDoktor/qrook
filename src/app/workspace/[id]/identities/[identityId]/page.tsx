import { WorkspaceIdentityEditor } from "@/components/dashboard/WorkspaceViews";
export default async function Page({ params }: { params: Promise<{ identityId: string }> }) {
  const { identityId } = await params;
  return <WorkspaceIdentityEditor identityId={identityId} />;
}

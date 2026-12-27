import { requireCreator } from "@/lib/auth";
import { db } from "@/lib/db";
import { vaultQuota } from "@/lib/settings";
import { StudioFrame } from "@/components/studio/StudioFrame";

export const metadata = { title: "Editor · MyTapCut" };

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const creator = await requireCreator();
  const { view } = await searchParams;
  const [vault, folders, quota] = await Promise.all([
    db.vaultItem.findMany({
      where: { creatorId: creator.id },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, kind: true, size: true, contentType: true, source: true, folderId: true, createdAt: true },
    }),
    db.vaultFolder.findMany({ where: { creatorId: creator.id }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    vaultQuota(),
  ]);
  return <StudioFrame vault={vault.map((v) => ({ ...v, createdAt: v.createdAt.toISOString() }))} folders={folders} quota={quota} startInVault={view === "vault"} />;
}

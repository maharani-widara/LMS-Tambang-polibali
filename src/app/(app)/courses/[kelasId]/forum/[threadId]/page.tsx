import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { relativeTime } from "@/lib/utils";
import { displayNamesForUsers } from "@/lib/displayName";
import { ReplyForm } from "./ReplyForm";

export default async function ThreadDetailPage({
  params,
}: {
  params: Promise<{ kelasId: string; threadId: string }>;
}) {
  const { kelasId, threadId } = await params;
  await getKelasContext(kelasId);

  const thread = await prisma.forumThread.findUnique({
    where: { id: threadId },
    include: { posts: { orderBy: { createdAt: "asc" } } },
  });
  if (!thread || thread.kelasId !== kelasId) notFound();

  const names = await displayNamesForUsers(thread.posts.map((p) => p.authorId));

  return (
    <div className="space-y-6">
      <PageHeader title={thread.judul} />
      <div className="space-y-3">
        {thread.posts.map((p) => (
          <Card key={p.id} className="p-4">
            <div className="mb-1.5 flex items-center justify-between">
              <p className="text-sm font-medium text-ink">{names.get(p.authorId) ?? "Pengguna"}</p>
              <p className="text-xs text-ink-soft">{relativeTime(p.createdAt)}</p>
            </div>
            <p className="whitespace-pre-line text-sm text-ink-soft">{p.isi}</p>
          </Card>
        ))}
      </div>
      <ReplyForm kelasId={kelasId} threadId={threadId} />
    </div>
  );
}

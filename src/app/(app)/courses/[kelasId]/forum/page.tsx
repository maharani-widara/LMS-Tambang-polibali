import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { Card } from "@/components/ui/Card";
import { relativeTime } from "@/lib/utils";
import { displayNamesForUsers } from "@/lib/displayName";
import { NewThreadForm } from "./NewThreadForm";

export default async function ForumPage({ params }: { params: Promise<{ kelasId: string }> }) {
  const { kelasId } = await params;
  await getKelasContext(kelasId);

  const threads = await prisma.forumThread.findMany({
    where: { kelasId },
    include: { author: true, _count: { select: { posts: true } } },
    orderBy: { createdAt: "desc" },
  });
  const names = await displayNamesForUsers(threads.map((t) => t.authorId));

  return (
    <div className="space-y-4">
      <NewThreadForm kelasId={kelasId} />
      <div className="space-y-2">
        {threads.map((t) => (
          <Link key={t.id} href={`/courses/${kelasId}/forum/${t.id}`}>
            <Card className="flex items-center justify-between p-4 hover:shadow-sm">
              <div>
                <p className="font-medium text-ink">{t.judul}</p>
                <p className="text-xs text-ink-soft">
                  oleh {names.get(t.authorId) ?? t.author.email} · {relativeTime(t.createdAt)}
                </p>
              </div>
              <div className="flex items-center gap-1 text-xs text-ink-soft">
                <MessageCircle size={13} /> {t._count.posts}
              </div>
            </Card>
          </Link>
        ))}
        {threads.length === 0 && (
          <Card className="p-6 text-center text-sm text-ink-soft">Belum ada diskusi. Mulai topik baru.</Card>
        )}
      </div>
    </div>
  );
}

import Link from "next/link";
import { Plus, Users, User as UserIcon } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/utils";

export default async function TugasListPage({ params }: { params: Promise<{ kelasId: string }> }) {
  const { kelasId } = await params;
  const { canEdit, mahasiswaId } = await getKelasContext(kelasId);

  const tugasList = await prisma.tugas.findMany({
    where: { kelasId },
    orderBy: { deadline: "asc" },
    include: {
      submissions: mahasiswaId
        ? { where: { OR: [{ mahasiswaId }, { kelompok: { anggota: { some: { mahasiswaId } } } }] } }
        : true,
      _count: { select: { submissions: true } },
    },
  });

  return (
    <div className="space-y-4">
      {canEdit && (
        <div className="flex justify-end">
          <Link href={`/courses/${kelasId}/tugas/baru`}>
            <Button size="sm">
              <Plus size={14} /> Buat Tugas
            </Button>
          </Link>
        </div>
      )}

      <div className="space-y-2">
        {tugasList.map((t) => {
          const mySubmission = mahasiswaId ? t.submissions[0] : undefined;
          const overdue = new Date() > t.deadline;
          return (
            <Link key={t.id} href={`/courses/${kelasId}/tugas/${t.id}`}>
              <Card className="p-4 hover:shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Badge tone={t.tipe === "KELOMPOK" ? "moss" : "amber"}>
                        {t.tipe === "KELOMPOK" ? <Users size={11} className="mr-1 inline" /> : <UserIcon size={11} className="mr-1 inline" />}
                        {t.tipe}
                      </Badge>
                      <span className="text-xs text-ink-soft">Deadline {formatDateTime(t.deadline)}</span>
                    </div>
                    <p className="mt-1.5 truncate font-medium text-ink">{t.judul}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    {canEdit ? (
                      <span className="text-xs text-ink-soft">{t._count.submissions} terkumpul</span>
                    ) : mySubmission ? (
                      mySubmission.nilaiAkhir != null ? (
                        <Badge tone="moss">Nilai: {mySubmission.nilaiAkhir}</Badge>
                      ) : (
                        <Badge tone="slate">Terkumpul</Badge>
                      )
                    ) : overdue ? (
                      <Badge tone="clay">Terlambat</Badge>
                    ) : (
                      <Badge tone="line">Belum dikumpulkan</Badge>
                    )}
                  </div>
                </div>
              </Card>
            </Link>
          );
        })}
        {tugasList.length === 0 && (
          <Card className="p-6 text-center text-sm text-ink-soft">Belum ada tugas.</Card>
        )}
      </div>
    </div>
  );
}

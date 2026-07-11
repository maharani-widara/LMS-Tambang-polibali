import Link from "next/link";
import { Plus, ListChecks } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/utils";

export default async function KuisListPage({ params }: { params: Promise<{ kelasId: string }> }) {
  const { kelasId } = await params;
  const { canEdit, mahasiswaId } = await getKelasContext(kelasId);

  const kuisList = await prisma.kuis.findMany({
    where: { kelasId },
    orderBy: { waktuMulai: "desc" },
    include: {
      attempt: mahasiswaId ? { where: { mahasiswaId } } : true,
      _count: { select: { soal: true } },
    },
  });

  const now = new Date();

  return (
    <div className="space-y-4">
      {canEdit && (
        <div className="flex justify-end gap-2">
          <Link href={`/courses/${kelasId}/kuis/bank`}>
            <Button size="sm" variant="secondary">
              <ListChecks size={14} /> Bank Soal
            </Button>
          </Link>
          <Link href={`/courses/${kelasId}/kuis/baru`}>
            <Button size="sm">
              <Plus size={14} /> Buat Kuis
            </Button>
          </Link>
        </div>
      )}

      <div className="space-y-2">
        {kuisList.map((k) => {
          const dibuka = now >= k.waktuMulai && now <= k.waktuSelesai;
          const myAttempts = mahasiswaId ? k.attempt : [];
          const bestAttempt = myAttempts
            .filter((a) => a.selesaiAt)
            .sort((a, b) => (b.skor ?? 0) - (a.skor ?? 0))[0];

          return (
            <Link key={k.id} href={`/courses/${kelasId}/kuis/${k.id}`}>
              <Card className="p-4 hover:shadow-sm">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="mb-1 flex items-center gap-2">
                      <Badge tone={dibuka ? "moss" : "line"}>{dibuka ? "Dibuka" : now < k.waktuMulai ? "Akan datang" : "Ditutup"}</Badge>
                      <span className="text-xs text-ink-soft">{k._count.soal} soal · {k.durasiMenit} menit</span>
                    </div>
                    <p className="font-medium text-ink">{k.judul}</p>
                    <p className="text-xs text-ink-soft">
                      {formatDateTime(k.waktuMulai)} — {formatDateTime(k.waktuSelesai)}
                    </p>
                  </div>
                  {!canEdit && bestAttempt && <Badge tone="amber">Nilai: {bestAttempt.skor ?? "-"}</Badge>}
                </div>
              </Card>
            </Link>
          );
        })}
        {kuisList.length === 0 && <Card className="p-6 text-center text-sm text-ink-soft">Belum ada kuis.</Card>}
      </div>
    </div>
  );
}

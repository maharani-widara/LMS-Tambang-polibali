import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { GradeEsaiForm } from "./GradeEsaiForm";

export default async function NilaiEsaiPage({
  params,
}: {
  params: Promise<{ kelasId: string; kuisId: string }>;
}) {
  const { kelasId, kuisId } = await params;
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) redirect(`/courses/${kelasId}/kuis`);

  const jawabanEsai = await prisma.kuisJawaban.findMany({
    where: { soal: { tipe: "ESAI" }, attempt: { kuisId, selesaiAt: { not: null } } },
    include: { soal: true, attempt: { include: { mahasiswa: true } } },
    orderBy: { attempt: { mahasiswa: { namaLengkap: "asc" } } },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Nilai Jawaban Esai" />
      <div className="space-y-3">
        {jawabanEsai.map((j) => (
          <Card key={j.id} className="p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-medium text-ink">{j.attempt.mahasiswa.namaLengkap}</p>
              {j.dinilaiManual ? <Badge tone="moss">Dinilai: {j.skor}</Badge> : <Badge tone="line">Belum dinilai</Badge>}
            </div>
            <p className="mb-1 text-xs text-ink-soft">{j.soal.pertanyaan}</p>
            <p className="mb-3 whitespace-pre-line rounded-md bg-bg p-2.5 text-sm text-ink">
              {j.jawabanText || "(tidak dijawab)"}
            </p>
            <GradeEsaiForm kelasId={kelasId} kuisId={kuisId} jawabanId={j.id} maks={j.soal.bobot} currentSkor={j.skor} />
          </Card>
        ))}
        {jawabanEsai.length === 0 && (
          <Card className="p-6 text-center text-sm text-ink-soft">Belum ada jawaban esai untuk dinilai.</Card>
        )}
      </div>
    </div>
  );
}

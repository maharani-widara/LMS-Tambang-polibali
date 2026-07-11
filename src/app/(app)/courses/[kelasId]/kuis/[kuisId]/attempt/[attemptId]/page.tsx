import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { submitAttempt } from "../../../actions";

export default async function AttemptPage({
  params,
}: {
  params: Promise<{ kelasId: string; kuisId: string; attemptId: string }>;
}) {
  const { kelasId, kuisId, attemptId } = await params;
  const { mahasiswaId } = await getKelasContext(kelasId);

  const attempt = await prisma.kuisAttempt.findUnique({ where: { id: attemptId } });
  if (!attempt || attempt.mahasiswaId !== mahasiswaId) notFound();
  if (attempt.selesaiAt) redirect(`/courses/${kelasId}/kuis/${kuisId}`);

  const kuis = await prisma.kuis.findUniqueOrThrow({
    where: { id: kuisId },
    include: { soal: { orderBy: { urutan: "asc" }, include: { soal: true } } },
  });

  return (
    <div className="space-y-6">
      <PageHeader title={kuis.judul} subtitle={`${kuis.soal.length} soal · durasi ${kuis.durasiMenit} menit`} />
      <form action={submitAttempt.bind(null, kelasId, kuisId, attemptId)} className="space-y-4">
        {kuis.soal.map(({ soal }, idx) => {
          const opsi: string[] = soal.pilihan ? JSON.parse(soal.pilihan) : [];
          return (
            <Card key={soal.id} className="p-4">
              <p className="mb-3 text-sm font-medium text-ink">
                {idx + 1}. {soal.pertanyaan}
                <span className="ml-2 text-xs font-normal text-ink-soft">({soal.bobot} poin)</span>
              </p>
              {soal.tipe === "PILIHAN_GANDA" ? (
                <div className="space-y-1.5">
                  {opsi.map((o, i) => (
                    <label key={i} className="flex items-center gap-2 rounded px-2 py-1.5 text-sm hover:bg-bg">
                      <input type="radio" name={`jawaban_${soal.id}`} value={String(i)} required />
                      {o}
                    </label>
                  ))}
                </div>
              ) : (
                <textarea name={`jawaban_${soal.id}`} rows={4} className="input" placeholder="Tulis jawaban Anda..." />
              )}
            </Card>
          );
        })}
        <Button type="submit">Kumpulkan Jawaban</Button>
      </form>
    </div>
  );
}

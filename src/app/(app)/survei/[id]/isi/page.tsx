import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { submitSurvei } from "../../actions";

export default async function IsiSurveiPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();
  if (session.user.role !== "MAHASISWA") redirect("/survei");

  const mahasiswa = await prisma.mahasiswa.findUniqueOrThrow({ where: { userId: session.user.id } });

  const survei = await prisma.surveiEvaluasi.findUnique({
    where: { id },
    include: { pertanyaan: { orderBy: { urutan: "asc" } }, kelas: { include: { mataKuliah: true } } },
  });
  if (!survei) notFound();

  const now = new Date();
  if (now < survei.bukaAt || now > survei.tutupAt) redirect("/survei");

  const existing = await prisma.surveiResponden.findUnique({
    where: { surveiId_mahasiswaId: { surveiId: id, mahasiswaId: mahasiswa.id } },
  });
  if (existing) redirect("/survei");

  return (
    <div className="space-y-6">
      <PageHeader title={survei.judul} subtitle={`${survei.kelas.mataKuliah.kode} — ${survei.kelas.mataKuliah.nama}`} />
      <form action={submitSurvei.bind(null, id)} className="space-y-4">
        {survei.pertanyaan.map((p, i) => (
          <Card key={p.id} className="p-4">
            <p className="mb-3 text-sm font-medium text-ink">{i + 1}. {p.pertanyaan}</p>
            {p.tipe === "SKALA" ? (
              <div className="flex gap-3">
                {[1, 2, 3, 4, 5].map((v) => (
                  <label key={v} className="flex flex-col items-center gap-1 text-xs text-ink-soft">
                    <input type="radio" name={`p_${p.id}`} value={v} required />
                    {v}
                  </label>
                ))}
              </div>
            ) : (
              <textarea name={`p_${p.id}`} rows={3} className="input" placeholder="Jawaban Anda..." />
            )}
          </Card>
        ))}
        <Button type="submit">Kirim Jawaban (Anonim)</Button>
      </form>
    </div>
  );
}

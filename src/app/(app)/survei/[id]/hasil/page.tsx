import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StrataBar } from "@/components/ui/StrataBar";

export default async function HasilSurveiPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();

  const survei = await prisma.surveiEvaluasi.findUnique({
    where: { id },
    include: {
      kelas: { include: { mataKuliah: true, dosen: true } },
      pertanyaan: { orderBy: { urutan: "asc" }, include: { jawaban: true } },
      _count: { select: { responden: true } },
    },
  });
  if (!survei) notFound();

  if (session.user.role === "DOSEN") {
    const dosen = await prisma.dosen.findUnique({ where: { userId: session.user.id } });
    if (dosen?.id !== survei.kelas.dosenId) redirect("/survei");
  } else if (session.user.role === "MAHASISWA") {
    redirect("/survei");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={survei.judul}
        subtitle={`${survei.kelas.mataKuliah.kode} — ${survei.kelas.mataKuliah.nama} · ${survei.kelas.dosen.namaLengkap}`}
        action={<Badge tone="slate">{survei._count.responden} responden</Badge>}
      />
      <div className="space-y-3">
        {survei.pertanyaan.map((p, i) => {
          if (p.tipe === "SKALA") {
            const nilaiList = p.jawaban.map((j) => j.jawabanSkala).filter((v): v is number => v != null);
            const avg = nilaiList.length > 0 ? nilaiList.reduce((a, b) => a + b, 0) / nilaiList.length : 0;
            return (
              <Card key={p.id} className="p-4">
                <p className="mb-2 text-sm font-medium text-ink">{i + 1}. {p.pertanyaan}</p>
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <StrataBar value={(avg / 5) * 100} height={8} />
                  </div>
                  <span className="font-mono text-sm text-ink">{avg.toFixed(2)} / 5</span>
                </div>
                <p className="mt-1 text-xs text-ink-soft">{nilaiList.length} jawaban</p>
              </Card>
            );
          }
          const teksList = p.jawaban.map((j) => j.jawabanTeks).filter((v): v is string => !!v);
          return (
            <Card key={p.id} className="p-4">
              <p className="mb-2 text-sm font-medium text-ink">{i + 1}. {p.pertanyaan}</p>
              <div className="space-y-1.5">
                {teksList.map((t, idx) => (
                  <p key={idx} className="rounded bg-bg px-2.5 py-1.5 text-xs text-ink-soft">{t}</p>
                ))}
                {teksList.length === 0 && <p className="text-xs text-ink-soft">Belum ada jawaban.</p>}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

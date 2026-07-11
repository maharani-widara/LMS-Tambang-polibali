import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/utils";
import { SurveiForm } from "./SurveiForm";

export default async function SurveiPage() {
  const session = await requireSession();
  const role = session.user.role;
  const now = new Date();

  if (role === "ADMIN" || role === "KAPRODI") {
    const kelasList = await prisma.kelas.findMany({ include: { mataKuliah: true } });
    const surveiList = await prisma.surveiEvaluasi.findMany({
      include: { kelas: { include: { mataKuliah: true } }, _count: { select: { responden: true } } },
      orderBy: { createdAt: "desc" },
    });

    return (
      <div className="space-y-6">
        <PageHeader title="Survei Evaluasi Pembelajaran" subtitle="Survei anonim, identitas responden tidak disimpan." />
        <SurveiForm kelasOptions={kelasList.map((k) => ({ id: k.id, label: `${k.mataKuliah.kode} — ${k.mataKuliah.nama}` }))} />
        <div className="space-y-2">
          {surveiList.map((s) => {
            const status = now < s.bukaAt ? "Akan datang" : now > s.tutupAt ? "Ditutup" : "Dibuka";
            return (
              <Card key={s.id} className="flex items-center justify-between p-4">
                <div>
                  <Badge tone={status === "Dibuka" ? "moss" : "line"}>{status}</Badge>
                  <p className="mt-1 font-medium text-ink">{s.judul}</p>
                  <p className="text-xs text-ink-soft">
                    {s.kelas.mataKuliah.kode} — {s.kelas.mataKuliah.nama} · {formatDateTime(s.bukaAt)} — {formatDateTime(s.tutupAt)} · {s._count.responden} respon
                  </p>
                </div>
                <Link href={`/survei/${s.id}/hasil`}>
                  <Button size="sm" variant="secondary">Lihat Hasil</Button>
                </Link>
              </Card>
            );
          })}
          {surveiList.length === 0 && <Card className="p-6 text-center text-sm text-ink-soft">Belum ada survei.</Card>}
        </div>
      </div>
    );
  }

  if (role === "DOSEN") {
    const dosen = await prisma.dosen.findUniqueOrThrow({
      where: { userId: session.user.id },
      include: { kelasDiampu: true },
    });
    const kelasIds = dosen.kelasDiampu.map((k) => k.id);
    const surveiList = await prisma.surveiEvaluasi.findMany({
      where: { kelasId: { in: kelasIds } },
      include: { kelas: { include: { mataKuliah: true } }, _count: { select: { responden: true } } },
      orderBy: { createdAt: "desc" },
    });

    return (
      <div className="space-y-6">
        <PageHeader title="Survei Evaluasi Pembelajaran" subtitle="Hasil agregat, identitas responden dirahasiakan." />
        <div className="space-y-2">
          {surveiList.map((s) => (
            <Card key={s.id} className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium text-ink">{s.judul}</p>
                <p className="text-xs text-ink-soft">
                  {s.kelas.mataKuliah.kode} — {s.kelas.mataKuliah.nama} · {s._count.responden} respon
                </p>
              </div>
              <Link href={`/survei/${s.id}/hasil`}>
                <Button size="sm" variant="secondary">Lihat Hasil</Button>
              </Link>
            </Card>
          ))}
          {surveiList.length === 0 && <Card className="p-6 text-center text-sm text-ink-soft">Belum ada survei untuk kelas Anda.</Card>}
        </div>
      </div>
    );
  }

  // MAHASISWA
  const mahasiswa = await prisma.mahasiswa.findUniqueOrThrow({
    where: { userId: session.user.id },
    include: { enrollments: true },
  });
  const kelasIds = mahasiswa.enrollments.map((e) => e.kelasId);
  const [surveiList, respondedIds] = await Promise.all([
    prisma.surveiEvaluasi.findMany({
      where: { kelasId: { in: kelasIds } },
      include: { kelas: { include: { mataKuliah: true } } },
      orderBy: { bukaAt: "desc" },
    }),
    prisma.surveiResponden.findMany({ where: { mahasiswaId: mahasiswa.id } }).then((r) => new Set(r.map((x) => x.surveiId))),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Survei Evaluasi Pembelajaran" subtitle="Jawaban Anda anonim dan tidak dapat dilihat dosen secara individual." />
      <div className="space-y-2">
        {surveiList.map((s) => {
          const dibuka = now >= s.bukaAt && now <= s.tutupAt;
          const sudahIsi = respondedIds.has(s.id);
          return (
            <Card key={s.id} className="flex items-center justify-between p-4">
              <div>
                <p className="font-medium text-ink">{s.judul}</p>
                <p className="text-xs text-ink-soft">{s.kelas.mataKuliah.kode} — {s.kelas.mataKuliah.nama}</p>
              </div>
              {sudahIsi ? (
                <Badge tone="moss">Sudah diisi</Badge>
              ) : dibuka ? (
                <Link href={`/survei/${s.id}/isi`}>
                  <Button size="sm">Isi Survei</Button>
                </Link>
              ) : (
                <Badge tone="line">{now < s.bukaAt ? "Belum dibuka" : "Ditutup"}</Badge>
              )}
            </Card>
          );
        })}
        {surveiList.length === 0 && <Card className="p-6 text-center text-sm text-ink-soft">Belum ada survei untuk mata kuliah Anda.</Card>}
      </div>
    </div>
  );
}

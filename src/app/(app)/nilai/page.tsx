import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { hitungNilaiMahasiswa } from "@/lib/nilai";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default async function NilaiPage() {
  const session = await requireSession();
  const role = session.user.role;

  if (role === "MAHASISWA") {
    const mahasiswa = await prisma.mahasiswa.findUnique({
      where: { userId: session.user.id },
      include: { enrollments: { include: { kelas: { include: { mataKuliah: true } } } } },
    });

    const rows = await Promise.all(
      (mahasiswa?.enrollments ?? []).map(async (e) => ({
        kelasId: e.kelas.id,
        kode: e.kelas.mataKuliah.kode,
        nama: e.kelas.mataKuliah.nama,
        nilai: mahasiswa ? await hitungNilaiMahasiswa(e.kelas.id, mahasiswa.id) : null,
      }))
    );

    return (
      <div className="space-y-6">
        <PageHeader title="Nilai Saya" subtitle="Rata-rata tugas dan kuis per mata kuliah" />
        <div className="space-y-2">
          {rows.map((r) => (
            <Link key={r.kelasId} href={`/nilai/${r.kelasId}`}>
              <Card className="flex items-center justify-between p-4 hover:shadow-sm">
                <div>
                  <Badge tone="amber">{r.kode}</Badge>
                  <p className="mt-1 font-medium text-ink">{r.nama}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-lg text-ink">{r.nilai?.nilaiAkhir ?? "-"}</span>
                  <ChevronRight size={16} className="text-ink-soft" />
                </div>
              </Card>
            </Link>
          ))}
          {rows.length === 0 && <Card className="p-6 text-center text-sm text-ink-soft">Belum ada data nilai.</Card>}
        </div>
      </div>
    );
  }

  const kelasList = await prisma.kelas.findMany({
    where: role === "DOSEN" ? { dosen: { userId: session.user.id } } : undefined,
    include: { mataKuliah: true, dosen: true, _count: { select: { enrollments: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Nilai & CPL" subtitle="Pilih kelas untuk melihat rekap nilai" />
      <div className="space-y-2">
        {kelasList.map((k) => (
          <Link key={k.id} href={`/nilai/${k.id}`}>
            <Card className="flex items-center justify-between p-4 hover:shadow-sm">
              <div>
                <Badge tone="amber">{k.mataKuliah.kode}</Badge>
                <p className="mt-1 font-medium text-ink">{k.mataKuliah.nama}</p>
                <p className="text-xs text-ink-soft">
                  {k.dosen.namaLengkap} · {k._count.enrollments} mahasiswa
                </p>
              </div>
              <ChevronRight size={16} className="text-ink-soft" />
            </Card>
          </Link>
        ))}
        {kelasList.length === 0 && <Card className="p-6 text-center text-sm text-ink-soft">Belum ada kelas.</Card>}
      </div>
    </div>
  );
}

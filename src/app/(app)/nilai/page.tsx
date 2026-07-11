import Link from "next/link";
import { ChevronRight, Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { hitungNilaiMahasiswa } from "@/lib/nilai";
import { hitungCplAngkatan } from "@/lib/cpl";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StrataBar } from "@/components/ui/StrataBar";

export default async function NilaiPage({
  searchParams,
}: {
  searchParams: Promise<{ angkatan?: string }>;
}) {
  const session = await requireSession();
  const role = session.user.role;
  const { angkatan: angkatanFilter } = await searchParams;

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

  const isProdiLevel = role === "ADMIN" || role === "KAPRODI";
  const angkatanList = isProdiLevel ? await prisma.angkatan.findMany({ orderBy: { tahun: "desc" } }) : [];
  const selectedAngkatan = angkatanFilter ? angkatanList.find((a) => String(a.tahun) === angkatanFilter) : undefined;
  const cplAchievements = isProdiLevel ? await hitungCplAngkatan(selectedAngkatan?.id) : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nilai & CPL"
        subtitle="Pilih kelas untuk melihat rekap nilai"
        action={
          isProdiLevel ? (
            <Link href={`/api/export/akreditasi${selectedAngkatan ? `?angkatan=${selectedAngkatan.tahun}` : ""}`}>
              <Button size="sm" variant="secondary">
                <Download size={13} /> Ekspor Laporan Akreditasi
              </Button>
            </Link>
          ) : undefined
        }
      />

      {isProdiLevel && (
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-ink-soft">
              CAPAIAN CPL {selectedAngkatan ? `— ANGKATAN ${selectedAngkatan.tahun}` : "— SEMUA ANGKATAN"}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              <Link href="/nilai">
                <Badge tone={!angkatanFilter ? "slate" : "line"}>Semua</Badge>
              </Link>
              {angkatanList.map((a) => (
                <Link key={a.id} href={`/nilai?angkatan=${a.tahun}`}>
                  <Badge tone={angkatanFilter === String(a.tahun) ? "slate" : "line"}>{a.tahun}</Badge>
                </Link>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            {cplAchievements.map((c) => (
              <Card key={c.cplId} className="p-4">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <Badge tone="amber" className="mr-2">{c.kode}</Badge>
                    <span className="text-sm text-ink">{c.deskripsi}</span>
                  </div>
                  <span className="font-mono text-sm text-ink">{c.persen ?? "-"}%</span>
                </div>
                <StrataBar value={c.persen ?? 0} height={8} />
              </Card>
            ))}
            {cplAchievements.length === 0 && (
              <Card className="p-6 text-center text-sm text-ink-soft">
                Belum ada data capaian CPL. Petakan CPMK ke tugas/soal pada halaman detail kelas.
              </Card>
            )}
          </div>
        </div>
      )}

      <div>
        {isProdiLevel && <h2 className="mb-3 text-sm font-semibold text-ink-soft">SEMUA MATA KULIAH</h2>}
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
    </div>
  );
}

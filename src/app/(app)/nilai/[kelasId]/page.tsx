import Link from "next/link";
import { Download, Calculator } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { hitungNilaiMahasiswa, huruf } from "@/lib/nilai";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { RecomputeButton } from "./RecomputeButton";

export default async function NilaiDetailPage({ params }: { params: Promise<{ kelasId: string }> }) {
  const { kelasId } = await params;
  const { canEdit, mahasiswaId, kelas } = await getKelasContext(kelasId);

  if (!canEdit) {
    const [tugasList, kuisList, nilai] = await Promise.all([
      prisma.tugas.findMany({
        where: { kelasId },
        include: {
          submissions: mahasiswaId
            ? { where: { OR: [{ mahasiswaId }, { kelompok: { anggota: { some: { mahasiswaId } } } }] } }
            : undefined,
        },
      }),
      prisma.kuis.findMany({
        where: { kelasId },
        include: { attempt: mahasiswaId ? { where: { mahasiswaId } } : undefined },
      }),
      mahasiswaId ? hitungNilaiMahasiswa(kelasId, mahasiswaId) : null,
    ]);

    return (
      <div className="space-y-6">
        <PageHeader title={`Nilai — ${kelas.mataKuliah.nama}`} />
        <Card className="grid grid-cols-3 divide-x divide-line p-0">
          <Stat label="Rata Tugas" value={nilai?.avgTugas} />
          <Stat label="Rata Kuis" value={nilai?.avgKuis} />
          <Stat label="Nilai Akhir" value={nilai?.nilaiAkhir} highlight />
        </Card>

        <div>
          <h2 className="mb-2 text-sm font-semibold text-ink-soft">TUGAS</h2>
          <Card className="overflow-hidden">
            {tugasList.map((t) => {
              const sub = t.submissions?.[0];
              return (
                <div key={t.id} className="flex items-center justify-between border-t border-line px-4 py-2.5 text-sm first:border-t-0">
                  <span className="text-ink">{t.judul}</span>
                  <span className="font-mono text-ink-soft">{sub?.nilaiAkhir ?? "-"}</span>
                </div>
              );
            })}
            {tugasList.length === 0 && <p className="p-4 text-sm text-ink-soft">Belum ada tugas.</p>}
          </Card>
        </div>

        <div>
          <h2 className="mb-2 text-sm font-semibold text-ink-soft">KUIS</h2>
          <Card className="overflow-hidden">
            {kuisList.map((k) => {
              const best = k.attempt?.filter((a) => a.skor != null).sort((a, b) => (b.skor ?? 0) - (a.skor ?? 0))[0];
              return (
                <div key={k.id} className="flex items-center justify-between border-t border-line px-4 py-2.5 text-sm first:border-t-0">
                  <span className="text-ink">{k.judul}</span>
                  <span className="font-mono text-ink-soft">{best?.skor ?? "-"}</span>
                </div>
              );
            })}
            {kuisList.length === 0 && <p className="p-4 text-sm text-ink-soft">Belum ada kuis.</p>}
          </Card>
        </div>
      </div>
    );
  }

  const enrollments = await prisma.kelasEnrollment.findMany({
    where: { kelasId },
    include: { mahasiswa: true },
    orderBy: { mahasiswa: { namaLengkap: "asc" } },
  });

  const rows = await Promise.all(
    enrollments.map(async (e) => ({
      mahasiswa: e.mahasiswa,
      nilai: await hitungNilaiMahasiswa(kelasId, e.mahasiswa.id),
    }))
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Nilai — ${kelas.mataKuliah.nama}`}
        action={
          <div className="flex gap-2">
            <RecomputeButton kelasId={kelasId} />
            <Link href={`/api/export/nilai/${kelasId}`}>
              <Button size="sm" variant="secondary">
                <Download size={13} /> Ekspor Excel
              </Button>
            </Link>
          </div>
        }
      />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-bg">
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">NIM</th>
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Nama</th>
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Rata Tugas</th>
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Rata Kuis</th>
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Nilai Akhir</th>
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Huruf</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.mahasiswa.id} className="border-t border-line">
                <td className="px-4 py-2.5 font-mono text-xs text-ink-soft">{r.mahasiswa.nim}</td>
                <td className="px-4 py-2.5 text-ink">{r.mahasiswa.namaLengkap}</td>
                <td className="px-4 py-2.5 font-mono text-ink-soft">{r.nilai.avgTugas ?? "-"}</td>
                <td className="px-4 py-2.5 font-mono text-ink-soft">{r.nilai.avgKuis ?? "-"}</td>
                <td className="px-4 py-2.5 font-mono text-ink">{r.nilai.nilaiAkhir ?? "-"}</td>
                <td className="px-4 py-2.5">
                  <Badge tone="amber">{huruf(r.nilai.nilaiAkhir)}</Badge>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-ink-soft">
                  Belum ada peserta.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
      <p className="flex items-center gap-1.5 text-xs text-ink-soft">
        <Calculator size={12} /> Nilai akhir dihitung otomatis dari rata-rata tugas & kuis. Klik &quot;Hitung Ulang&quot; untuk menyimpan snapshot resmi.
      </p>
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value?: number | null; highlight?: boolean }) {
  return (
    <div className="p-4">
      <p className="text-xs uppercase tracking-wide text-ink-soft">{label}</p>
      <p className={`mt-1 font-mono text-2xl ${highlight ? "text-amber" : "text-ink"}`}>{value ?? "-"}</p>
    </div>
  );
}

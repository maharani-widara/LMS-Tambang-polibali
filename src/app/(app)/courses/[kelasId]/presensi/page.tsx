import Link from "next/link";
import { CheckCircle2, Clock, Edit3 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default async function PresensiPage({ params }: { params: Promise<{ kelasId: string }> }) {
  const { kelasId } = await params;
  const { canEdit, mahasiswaId } = await getKelasContext(kelasId);

  const pertemuan = await prisma.pertemuan.findMany({
    where: { kelasId },
    orderBy: { nomor: "asc" },
    include: { _count: { select: { presensi: true } } },
  });
  const totalPertemuan = pertemuan.length;

  if (canEdit) {
    const enrollments = await prisma.kelasEnrollment.findMany({
      where: { kelasId },
      include: { mahasiswa: true },
    });
    const presensiAll = await prisma.presensi.findMany({ where: { pertemuan: { kelasId } } });

    const rows = enrollments.map((e) => {
      const own = presensiAll.filter((p) => p.mahasiswaId === e.mahasiswaId);
      const hadir = own.filter((p) => p.status === "HADIR").length;
      return { mahasiswa: e.mahasiswa, hadir, total: totalPertemuan };
    });

    return (
      <div className="space-y-6">
        <div>
          <h2 className="mb-3 text-sm font-semibold text-ink-soft">ISI PRESENSI PER PERTEMUAN</h2>
          <div className="flex flex-wrap gap-2">
            {pertemuan.map((p) => (
              <Link key={p.id} href={`/courses/${kelasId}/presensi/${p.id}`}>
                <span
                  className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium ${
                    p._count.presensi > 0
                      ? "border-moss/30 bg-moss/10 text-moss"
                      : "border-line bg-panel text-ink-soft hover:text-ink"
                  }`}
                >
                  <Edit3 size={11} /> P{p.nomor}
                </span>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-3 text-sm font-semibold text-ink-soft">REKAP PRESENSI</h2>
          <Card className="overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-bg">
                  <th className="px-4 py-2.5 text-left font-medium text-ink-soft">NIM</th>
                  <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Nama</th>
                  <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Hadir</th>
                  <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.mahasiswa.id} className="border-t border-line">
                    <td className="px-4 py-2.5 font-mono text-xs text-ink-soft">{r.mahasiswa.nim}</td>
                    <td className="px-4 py-2.5 text-ink">{r.mahasiswa.namaLengkap}</td>
                    <td className="px-4 py-2.5 font-mono text-ink">
                      {r.hadir}/{r.total}
                    </td>
                    <td className="px-4 py-2.5">
                      {r.total > 0 && r.hadir / r.total >= 0.75 ? (
                        <span className="flex items-center gap-1 text-xs text-moss">
                          <CheckCircle2 size={13} /> Baik
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-xs text-clay">
                          <Clock size={13} /> Perlu perhatian
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      </div>
    );
  }

  // Mahasiswa: only their own recap
  const own = mahasiswaId
    ? await prisma.presensi.findMany({
        where: { mahasiswaId, pertemuan: { kelasId } },
        include: { pertemuan: true },
        orderBy: { pertemuan: { nomor: "asc" } },
      })
    : [];
  const hadir = own.filter((p) => p.status === "HADIR").length;

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <p className="text-sm text-ink-soft">Kehadiran Anda</p>
        <p className="font-mono text-2xl text-ink">
          {hadir}/{totalPertemuan}
        </p>
      </Card>
      <div className="space-y-1.5">
        {pertemuan.map((p) => {
          const rec = own.find((o) => o.pertemuan.id === p.id);
          return (
            <Card key={p.id} className="flex items-center justify-between p-3">
              <span className="text-sm text-ink">
                P{p.nomor} — {p.judul}
              </span>
              <StatusBadge status={rec?.status} />
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status?: string }) {
  if (!status) return <Badge tone="line">Belum tercatat</Badge>;
  const toneMap: Record<string, "moss" | "amber" | "clay"> = {
    HADIR: "moss",
    IZIN: "amber",
    SAKIT: "amber",
    ALPA: "clay",
  };
  return <Badge tone={toneMap[status] ?? "line"}>{status}</Badge>;
}

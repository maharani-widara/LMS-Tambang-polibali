import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/utils";
import { StartAttemptButton } from "./StartAttemptButton";

export default async function KuisDetailPage({
  params,
}: {
  params: Promise<{ kelasId: string; kuisId: string }>;
}) {
  const { kelasId, kuisId } = await params;
  const { canEdit, mahasiswaId } = await getKelasContext(kelasId);

  const kuis = await prisma.kuis.findUnique({
    where: { id: kuisId },
    include: { soal: { include: { soal: true } } },
  });
  if (!kuis) notFound();

  const now = new Date();
  const dibuka = now >= kuis.waktuMulai && now <= kuis.waktuSelesai;
  const adaEsai = kuis.soal.some((ks) => ks.soal.tipe === "ESAI");

  if (!canEdit) {
    const attempts = mahasiswaId
      ? await prisma.kuisAttempt.findMany({ where: { kuisId, mahasiswaId }, orderBy: { percobaanKe: "asc" } })
      : [];
    const inProgress = attempts.find((a) => !a.selesaiAt);
    const canStart = dibuka && attempts.length < kuis.maksPercobaan && !inProgress;

    return (
      <div className="space-y-6">
        <PageHeader
          title={kuis.judul}
          subtitle={`${kuis.soal.length} soal · ${kuis.durasiMenit} menit · maks ${kuis.maksPercobaan}x percobaan`}
        />
        <Card className="space-y-3 p-5">
          <p className="text-sm text-ink-soft">
            Dibuka {formatDateTime(kuis.waktuMulai)} — {formatDateTime(kuis.waktuSelesai)}
          </p>

          {inProgress && (
            <Link href={`/courses/${kelasId}/kuis/${kuisId}/attempt/${inProgress.id}`}>
              <Button size="sm">Lanjutkan Kuis</Button>
            </Link>
          )}
          {!inProgress && canStart && <StartAttemptButton kelasId={kelasId} kuisId={kuisId} />}
          {!dibuka && !inProgress && (
            <p className="text-xs text-ink-soft">
              {now < kuis.waktuMulai ? "Kuis belum dibuka." : "Waktu pengerjaan kuis sudah berakhir."}
            </p>
          )}
          {attempts.length >= kuis.maksPercobaan && !inProgress && (
            <p className="text-xs text-ink-soft">Anda telah mencapai batas percobaan.</p>
          )}

          {attempts.filter((a) => a.selesaiAt).length > 0 && (
            <div className="border-t border-line pt-3">
              <p className="mb-2 text-xs font-medium text-ink-soft">Riwayat percobaan</p>
              <div className="space-y-1.5">
                {attempts
                  .filter((a) => a.selesaiAt)
                  .map((a) => (
                    <div key={a.id} className="flex items-center justify-between text-sm">
                      <span className="text-ink-soft">Percobaan {a.percobaanKe}</span>
                      <Badge tone={a.skor != null ? "moss" : "line"}>
                        {a.skor != null ? `Nilai: ${a.skor}` : "Menunggu penilaian esai"}
                      </Badge>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </Card>
      </div>
    );
  }

  // Dosen/admin view
  const attempts = await prisma.kuisAttempt.findMany({
    where: { kuisId },
    include: { mahasiswa: true },
    orderBy: { mulaiAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title={kuis.judul}
        subtitle={`${kuis.soal.length} soal · ${formatDateTime(kuis.waktuMulai)} — ${formatDateTime(kuis.waktuSelesai)}`}
        action={
          adaEsai ? (
            <Link href={`/courses/${kelasId}/kuis/${kuisId}/nilai`}>
              <Button size="sm" variant="secondary">Nilai Esai</Button>
            </Link>
          ) : undefined
        }
      />
      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-bg">
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">NIM</th>
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Nama</th>
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Percobaan</th>
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Nilai</th>
            </tr>
          </thead>
          <tbody>
            {attempts.map((a) => (
              <tr key={a.id} className="border-t border-line">
                <td className="px-4 py-2.5 font-mono text-xs text-ink-soft">{a.mahasiswa.nim}</td>
                <td className="px-4 py-2.5 text-ink">{a.mahasiswa.namaLengkap}</td>
                <td className="px-4 py-2.5 text-ink-soft">{a.percobaanKe}</td>
                <td className="px-4 py-2.5">
                  {a.skor != null ? (
                    <span className="font-mono text-ink">{a.skor}</span>
                  ) : a.selesaiAt ? (
                    <Badge tone="amber">Menunggu nilai esai</Badge>
                  ) : (
                    <Badge tone="line">Belum selesai</Badge>
                  )}
                </td>
              </tr>
            ))}
            {attempts.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-ink-soft">
                  Belum ada mahasiswa yang mengerjakan.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

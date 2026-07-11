import { notFound, redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatDate, formatDateTime } from "@/lib/utils";
import { StatusControls } from "../../ta/[id]/StatusControls";
import { SesiForm } from "./SesiForm";

const STATUS_TONE: Record<string, "amber" | "moss" | "clay" | "slate" | "line"> = {
  DIAJUKAN: "line",
  DISETUJUI: "amber",
  DITOLAK: "clay",
  BERJALAN: "amber",
  SELESAI: "moss",
};

export default async function BimbinganPKLDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();

  const pkl = await prisma.bimbinganPKL.findUnique({
    where: { id },
    include: {
      mahasiswa: true,
      dosenPembimbing: true,
      sesi: { orderBy: { tanggal: "desc" } },
    },
  });
  if (!pkl) notFound();

  let isOwnerMahasiswa = false;
  let isPembimbing = false;
  if (session.user.role === "MAHASISWA") {
    const mhs = await prisma.mahasiswa.findUnique({ where: { userId: session.user.id } });
    isOwnerMahasiswa = mhs?.id === pkl.mahasiswaId;
  }
  if (session.user.role === "DOSEN") {
    const dsn = await prisma.dosen.findUnique({ where: { userId: session.user.id } });
    isPembimbing = dsn?.id === pkl.dosenPembimbingId;
  }
  const canManage = session.user.role === "ADMIN" || session.user.role === "KAPRODI";
  if (!isOwnerMahasiswa && !isPembimbing && !canManage) redirect("/bimbingan");

  return (
    <div className="space-y-6">
      <PageHeader
        title={pkl.perusahaan}
        subtitle={`${pkl.mahasiswa.namaLengkap} (${pkl.mahasiswa.nim}) — ${pkl.lokasi}`}
        action={<Badge tone={STATUS_TONE[pkl.status]}>{pkl.status}</Badge>}
      />

      <Card className="grid grid-cols-2 gap-4 p-4 text-sm sm:grid-cols-4">
        <div>
          <p className="text-xs text-ink-soft">Mulai</p>
          <p className="text-ink">{formatDate(pkl.tanggalMulai)}</p>
        </div>
        <div>
          <p className="text-xs text-ink-soft">Selesai</p>
          <p className="text-ink">{formatDate(pkl.tanggalSelesai)}</p>
        </div>
        <div>
          <p className="text-xs text-ink-soft">Dosen Pembimbing</p>
          <p className="text-ink">{pkl.dosenPembimbing?.namaLengkap ?? "-"}</p>
        </div>
        <div>
          <p className="text-xs text-ink-soft">Pembimbing Lapangan</p>
          <p className="text-ink">{pkl.pembimbingLapangan ?? "-"}</p>
        </div>
      </Card>

      {(isPembimbing || canManage) && <StatusControls tipe="PKL" id={pkl.id} currentStatus={pkl.status} />}

      <div>
        <h2 className="mb-3 text-sm font-semibold text-ink-soft">BUKU BIMBINGAN DIGITAL</h2>
        <div className="space-y-3">
          {pkl.sesi.map((s) => (
            <Card key={s.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-ink-soft">{formatDateTime(s.tanggal)}</p>
                  <p className="mt-1 whitespace-pre-line text-sm text-ink">{s.catatan}</p>
                </div>
                {s.ttdDosenData && (
                  <div className="shrink-0 text-center">
                    {/* eslint-disable-next-line @next/next/no-img-element -- data URL signature, not optimizable */}
                    <img src={s.ttdDosenData} alt="Tanda tangan dosen" width={120} height={42} className="rounded border border-line bg-white" />
                    <p className="mt-1 flex items-center gap-1 text-[10px] text-moss">
                      <CheckCircle2 size={10} /> Ditandatangani {formatDateTime(s.ttdDosenAt)}
                    </p>
                  </div>
                )}
              </div>
            </Card>
          ))}
          {pkl.sesi.length === 0 && <Card className="p-6 text-center text-sm text-ink-soft">Belum ada sesi bimbingan.</Card>}
        </div>
      </div>

      {isPembimbing && <SesiForm bimbinganPklId={pkl.id} />}
    </div>
  );
}

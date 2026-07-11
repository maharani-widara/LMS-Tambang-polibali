import { notFound, redirect } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/utils";
import { SesiForm } from "./SesiForm";
import { StatusControls } from "./StatusControls";

const STATUS_TONE: Record<string, "amber" | "moss" | "clay" | "slate" | "line"> = {
  DIAJUKAN: "line",
  DISETUJUI: "amber",
  DITOLAK: "clay",
  BERJALAN: "amber",
  SELESAI: "moss",
};

export default async function BimbinganTADetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await requireSession();

  const ta = await prisma.bimbinganTA.findUnique({
    where: { id },
    include: {
      mahasiswa: true,
      dosenPembimbing: true,
      sesi: { orderBy: { tanggal: "desc" } },
    },
  });
  if (!ta) notFound();

  let isOwnerMahasiswa = false;
  let isPembimbing = false;
  if (session.user.role === "MAHASISWA") {
    const mhs = await prisma.mahasiswa.findUnique({ where: { userId: session.user.id } });
    isOwnerMahasiswa = mhs?.id === ta.mahasiswaId;
  }
  if (session.user.role === "DOSEN") {
    const dsn = await prisma.dosen.findUnique({ where: { userId: session.user.id } });
    isPembimbing = dsn?.id === ta.dosenPembimbingId;
  }
  const canManage = session.user.role === "ADMIN" || session.user.role === "KAPRODI";
  if (!isOwnerMahasiswa && !isPembimbing && !canManage) redirect("/bimbingan");

  return (
    <div className="space-y-6">
      <PageHeader
        title={ta.judul}
        subtitle={`${ta.mahasiswa.namaLengkap} (${ta.mahasiswa.nim})`}
        action={<Badge tone={STATUS_TONE[ta.status]}>{ta.status}</Badge>}
      />

      {ta.abstraksi && (
        <Card className="p-4">
          <p className="mb-1 text-xs font-medium text-ink-soft">Abstraksi</p>
          <p className="whitespace-pre-line text-sm text-ink">{ta.abstraksi}</p>
        </Card>
      )}

      {(isPembimbing || canManage) && (
        <StatusControls tipe="TA" id={ta.id} currentStatus={ta.status} />
      )}

      <div>
        <h2 className="mb-3 text-sm font-semibold text-ink-soft">BUKU BIMBINGAN DIGITAL</h2>
        <div className="space-y-3">
          {ta.sesi.map((s) => (
            <Card key={s.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-ink-soft">{formatDateTime(s.tanggal)}</p>
                  <p className="mt-1 whitespace-pre-line text-sm text-ink">{s.catatan}</p>
                  {s.progres && <p className="mt-1 text-xs text-ink-soft">Progres: {s.progres}</p>}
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
          {ta.sesi.length === 0 && <Card className="p-6 text-center text-sm text-ink-soft">Belum ada sesi bimbingan.</Card>}
        </div>
      </div>

      {isPembimbing && <SesiForm bimbinganTaId={ta.id} />}
    </div>
  );
}

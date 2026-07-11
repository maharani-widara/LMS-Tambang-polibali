import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { AjukanTAForm, AjukanPKLForm } from "./AjukanForms";
import { AssignDosenForm } from "./AssignDosenForm";

const STATUS_TONE: Record<string, "amber" | "moss" | "clay" | "slate" | "line"> = {
  DIAJUKAN: "line",
  DISETUJUI: "amber",
  DITOLAK: "clay",
  BERJALAN: "amber",
  SELESAI: "moss",
};

export default async function BimbinganPage() {
  const session = await requireSession();
  const role = session.user.role;

  if (role === "MAHASISWA") {
    const mahasiswa = await prisma.mahasiswa.findUniqueOrThrow({
      where: { userId: session.user.id },
      include: {
        bimbinganTA: { include: { dosenPembimbing: true, sesi: true }, orderBy: { createdAt: "desc" } },
        bimbinganPKL: { include: { dosenPembimbing: true, sesi: true }, orderBy: { createdAt: "desc" } },
      },
    });

    return (
      <div className="space-y-8">
        <PageHeader title="Bimbingan TA & PKL" />

        <div>
          <h2 className="mb-3 text-sm font-semibold text-ink-soft">TUGAS AKHIR</h2>
          {mahasiswa.bimbinganTA.length === 0 ? (
            <AjukanTAForm />
          ) : (
            <div className="space-y-2">
              {mahasiswa.bimbinganTA.map((ta) => (
                <Link key={ta.id} href={`/bimbingan/ta/${ta.id}`}>
                  <Card className="flex items-center justify-between p-4 hover:shadow-sm">
                    <div>
                      <p className="font-medium text-ink">{ta.judul}</p>
                      <p className="text-xs text-ink-soft">
                        Pembimbing: {ta.dosenPembimbing?.namaLengkap ?? "Belum ditetapkan"} · {ta.sesi.length} sesi
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={STATUS_TONE[ta.status]}>{ta.status}</Badge>
                      <ChevronRight size={16} className="text-ink-soft" />
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="mb-3 text-sm font-semibold text-ink-soft">PRAKTIK KERJA LAPANGAN</h2>
          {mahasiswa.bimbinganPKL.length === 0 ? (
            <AjukanPKLForm />
          ) : (
            <div className="space-y-2">
              {mahasiswa.bimbinganPKL.map((pkl) => (
                <Link key={pkl.id} href={`/bimbingan/pkl/${pkl.id}`}>
                  <Card className="flex items-center justify-between p-4 hover:shadow-sm">
                    <div>
                      <p className="font-medium text-ink">{pkl.perusahaan}</p>
                      <p className="text-xs text-ink-soft">
                        {pkl.lokasi} · Pembimbing: {pkl.dosenPembimbing?.namaLengkap ?? "Belum ditetapkan"} · {pkl.sesi.length} sesi
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge tone={STATUS_TONE[pkl.status]}>{pkl.status}</Badge>
                      <ChevronRight size={16} className="text-ink-soft" />
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (role === "DOSEN") {
    const dosen = await prisma.dosen.findUniqueOrThrow({
      where: { userId: session.user.id },
      include: {
        bimbinganTA: { include: { mahasiswa: true, sesi: true }, orderBy: { createdAt: "desc" } },
        bimbinganPKL: { include: { mahasiswa: true, sesi: true }, orderBy: { createdAt: "desc" } },
      },
    });

    return (
      <div className="space-y-8">
        <PageHeader title="Bimbingan TA & PKL" subtitle="Mahasiswa yang Anda bimbing" />
        <div>
          <h2 className="mb-3 text-sm font-semibold text-ink-soft">TUGAS AKHIR</h2>
          <div className="space-y-2">
            {dosen.bimbinganTA.map((ta) => (
              <Link key={ta.id} href={`/bimbingan/ta/${ta.id}`}>
                <Card className="flex items-center justify-between p-4 hover:shadow-sm">
                  <div>
                    <p className="font-medium text-ink">{ta.judul}</p>
                    <p className="text-xs text-ink-soft">{ta.mahasiswa.namaLengkap} ({ta.mahasiswa.nim}) · {ta.sesi.length} sesi</p>
                  </div>
                  <Badge tone={STATUS_TONE[ta.status]}>{ta.status}</Badge>
                </Card>
              </Link>
            ))}
            {dosen.bimbinganTA.length === 0 && <Card className="p-6 text-center text-sm text-ink-soft">Belum ada bimbingan TA.</Card>}
          </div>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold text-ink-soft">PKL</h2>
          <div className="space-y-2">
            {dosen.bimbinganPKL.map((pkl) => (
              <Link key={pkl.id} href={`/bimbingan/pkl/${pkl.id}`}>
                <Card className="flex items-center justify-between p-4 hover:shadow-sm">
                  <div>
                    <p className="font-medium text-ink">{pkl.perusahaan}</p>
                    <p className="text-xs text-ink-soft">{pkl.mahasiswa.namaLengkap} ({pkl.mahasiswa.nim}) · {pkl.sesi.length} sesi</p>
                  </div>
                  <Badge tone={STATUS_TONE[pkl.status]}>{pkl.status}</Badge>
                </Card>
              </Link>
            ))}
            {dosen.bimbinganPKL.length === 0 && <Card className="p-6 text-center text-sm text-ink-soft">Belum ada bimbingan PKL.</Card>}
          </div>
        </div>
      </div>
    );
  }

  // KAPRODI / ADMIN monitoring
  const [taList, pklList, dosenList] = await Promise.all([
    prisma.bimbinganTA.findMany({
      include: { mahasiswa: true, dosenPembimbing: true, sesi: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.bimbinganPKL.findMany({
      include: { mahasiswa: true, dosenPembimbing: true, sesi: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.dosen.findMany({ orderBy: { namaLengkap: "asc" } }),
  ]);

  return (
    <div className="space-y-8">
      <PageHeader title="Bimbingan TA & PKL" subtitle="Monitoring seluruh mahasiswa aktif" />
      <div>
        <h2 className="mb-3 text-sm font-semibold text-ink-soft">TUGAS AKHIR ({taList.length})</h2>
        <div className="space-y-2">
          {taList.map((ta) => (
            <Card key={ta.id} className="p-4">
              <div className="flex items-center justify-between gap-3">
                <Link href={`/bimbingan/ta/${ta.id}`} className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink hover:underline">{ta.judul}</p>
                  <p className="text-xs text-ink-soft">
                    {ta.mahasiswa.namaLengkap} ({ta.mahasiswa.nim}) · {ta.dosenPembimbing?.namaLengkap ?? "Belum ada pembimbing"} · {ta.sesi.length} sesi
                  </p>
                </Link>
                <Badge tone={STATUS_TONE[ta.status]}>{ta.status}</Badge>
              </div>
              {!ta.dosenPembimbingId && (
                <div className="mt-2 border-t border-line pt-2">
                  <AssignDosenForm tipe="TA" id={ta.id} dosenOptions={dosenList} />
                </div>
              )}
            </Card>
          ))}
          {taList.length === 0 && <Card className="p-6 text-center text-sm text-ink-soft">Belum ada pengajuan TA.</Card>}
        </div>
      </div>
      <div>
        <h2 className="mb-3 text-sm font-semibold text-ink-soft">PKL ({pklList.length})</h2>
        <div className="space-y-2">
          {pklList.map((pkl) => (
            <Card key={pkl.id} className="p-4">
              <div className="flex items-center justify-between gap-3">
                <Link href={`/bimbingan/pkl/${pkl.id}`} className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink hover:underline">{pkl.perusahaan}</p>
                  <p className="text-xs text-ink-soft">
                    {pkl.mahasiswa.namaLengkap} ({pkl.mahasiswa.nim}) · {pkl.dosenPembimbing?.namaLengkap ?? "Belum ada pembimbing"} · {pkl.sesi.length} sesi
                  </p>
                </Link>
                <Badge tone={STATUS_TONE[pkl.status]}>{pkl.status}</Badge>
              </div>
              {!pkl.dosenPembimbingId && (
                <div className="mt-2 border-t border-line pt-2">
                  <AssignDosenForm tipe="PKL" id={pkl.id} dosenOptions={dosenList} />
                </div>
              )}
            </Card>
          ))}
          {pklList.length === 0 && <Card className="p-6 text-center text-sm text-ink-soft">Belum ada pengajuan PKL.</Card>}
        </div>
      </div>
    </div>
  );
}

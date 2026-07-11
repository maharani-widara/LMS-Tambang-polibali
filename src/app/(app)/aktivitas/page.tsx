import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { relativeTime } from "@/lib/utils";
import { displayNamesForUsers } from "@/lib/displayName";

const TIPE_LABEL: Record<string, string> = {
  AKSES_MATERI: "Akses Materi",
  SUBMIT_TUGAS: "Kumpul Tugas",
  KERJAKAN_KUIS: "Kerjakan Kuis",
  FORUM_POST: "Forum",
  LOGIN: "Login",
};

const TIPE_TONE: Record<string, "amber" | "moss" | "clay" | "slate" | "line"> = {
  AKSES_MATERI: "amber",
  SUBMIT_TUGAS: "moss",
  KERJAKAN_KUIS: "clay",
  FORUM_POST: "slate",
  LOGIN: "line",
};

export default async function AktivitasPage({
  searchParams,
}: {
  searchParams: Promise<{ kelas?: string }>;
}) {
  const session = await requireSession();
  const { kelas: kelasFilter } = await searchParams;

  let where: { mahasiswaId?: string; kelasId?: { in: string[] } | string } = {};
  let kelasOptions: { id: string; label: string }[] = [];

  if (session.user.role === "MAHASISWA") {
    const mahasiswa = await prisma.mahasiswa.findUnique({ where: { userId: session.user.id } });
    where = { mahasiswaId: mahasiswa?.id };
  } else if (session.user.role === "DOSEN") {
    const dosen = await prisma.dosen.findUnique({
      where: { userId: session.user.id },
      include: { kelasDiampu: { include: { mataKuliah: true } } },
    });
    const kelasIds = dosen?.kelasDiampu.map((k) => k.id) ?? [];
    kelasOptions = (dosen?.kelasDiampu ?? []).map((k) => ({ id: k.id, label: `${k.mataKuliah.kode} — ${k.mataKuliah.nama}` }));
    where = kelasFilter ? { kelasId: kelasFilter } : { kelasId: { in: kelasIds } };
  } else {
    const all = await prisma.kelas.findMany({ include: { mataKuliah: true } });
    kelasOptions = all.map((k) => ({ id: k.id, label: `${k.mataKuliah.kode} — ${k.mataKuliah.nama}` }));
    if (kelasFilter) where = { kelasId: kelasFilter };
  }

  const logs = await prisma.activityLog.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { mahasiswa: true },
  });
  const names = await displayNamesForUsers(logs.map((l) => l.userId));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Riwayat Aktivitas Belajar"
        subtitle={
          session.user.role === "MAHASISWA"
            ? "Riwayat akses materi, tugas, kuis, dan forum Anda"
            : "Pantau keterlibatan mahasiswa pada kelas Anda"
        }
      />

      {kelasOptions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <a href="/aktivitas">
            <Badge tone={!kelasFilter ? "slate" : "line"}>Semua Kelas</Badge>
          </a>
          {kelasOptions.map((k) => (
            <a key={k.id} href={`/aktivitas?kelas=${k.id}`}>
              <Badge tone={kelasFilter === k.id ? "slate" : "line"}>{k.label}</Badge>
            </a>
          ))}
        </div>
      )}

      <Card className="overflow-hidden">
        {logs.map((log) => (
          <div key={log.id} className="flex items-center justify-between gap-3 border-t border-line px-4 py-2.5 text-sm first:border-t-0">
            <div className="min-w-0">
              <p className="truncate text-ink">{log.deskripsi}</p>
              {session.user.role !== "MAHASISWA" && (
                <p className="text-xs text-ink-soft">{log.mahasiswa?.namaLengkap ?? names.get(log.userId)}</p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Badge tone={TIPE_TONE[log.tipe] ?? "line"}>{TIPE_LABEL[log.tipe] ?? log.tipe}</Badge>
              <span className="text-xs text-ink-soft">{relativeTime(log.createdAt)}</span>
            </div>
          </div>
        ))}
        {logs.length === 0 && <p className="p-6 text-center text-sm text-ink-soft">Belum ada aktivitas tercatat.</p>}
      </Card>
    </div>
  );
}

import { Trash2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { relativeTime } from "@/lib/utils";
import { PengumumanForm } from "./PengumumanForm";
import { deletePengumuman } from "./actions";

export default async function PengumumanPage() {
  const session = await requireSession();

  let myKelasIds: string[] = [];
  let kelasOptions: { id: string; label: string }[] = [];

  if (session.user.role === "MAHASISWA") {
    const mahasiswa = await prisma.mahasiswa.findUnique({
      where: { userId: session.user.id },
      include: { enrollments: true },
    });
    myKelasIds = mahasiswa?.enrollments.map((e) => e.kelasId) ?? [];
  } else if (session.user.role === "DOSEN") {
    const dosen = await prisma.dosen.findUnique({
      where: { userId: session.user.id },
      include: { kelasDiampu: { include: { mataKuliah: true } } },
    });
    myKelasIds = dosen?.kelasDiampu.map((k) => k.id) ?? [];
    kelasOptions = (dosen?.kelasDiampu ?? []).map((k) => ({ id: k.id, label: `${k.mataKuliah.kode} — ${k.mataKuliah.nama}` }));
  } else {
    const all = await prisma.kelas.findMany({ include: { mataKuliah: true } });
    kelasOptions = all.map((k) => ({ id: k.id, label: `${k.mataKuliah.kode} — ${k.mataKuliah.nama}` }));
  }

  const scope =
    session.user.role === "ADMIN" || session.user.role === "KAPRODI"
      ? undefined
      : { OR: [{ kelasId: null }, { kelasId: { in: myKelasIds } }] };

  const pengumumanList = await prisma.pengumuman.findMany({
    where: scope,
    include: { kelas: { include: { mataKuliah: true } }, author: true },
    orderBy: { createdAt: "desc" },
  });

  const canCreate = ["ADMIN", "KAPRODI", "DOSEN"].includes(session.user.role);

  return (
    <div className="space-y-6">
      <PageHeader title="Pengumuman" />
      {canCreate && <PengumumanForm kelasOptions={kelasOptions} />}
      <div className="space-y-3">
        {pengumumanList.map((p) => {
          return (
            <Card key={p.id} className="p-4">
              <div className="mb-1 flex items-center justify-between">
                <p className="text-xs text-ink-soft">
                  {p.kelas ? `${p.kelas.mataKuliah.kode} — ${p.kelas.mataKuliah.nama}` : "Program Studi"} ·{" "}
                  {relativeTime(p.createdAt)}
                </p>
                {(session.user.role === "ADMIN" || session.user.role === "KAPRODI" || p.authorId === session.user.id) && (
                  <form action={deletePengumuman.bind(null, p.id)}>
                    <button className="rounded p-1 text-ink-soft hover:bg-clay/10 hover:text-clay">
                      <Trash2 size={13} />
                    </button>
                  </form>
                )}
              </div>
              <p className="text-sm font-medium text-ink">{p.judul}</p>
              <p className="mt-1 whitespace-pre-line text-sm text-ink-soft">{p.isi}</p>
            </Card>
          );
        })}
        {pengumumanList.length === 0 && (
          <Card className="p-6 text-center text-sm text-ink-soft">Belum ada pengumuman.</Card>
        )}
      </div>
    </div>
  );
}

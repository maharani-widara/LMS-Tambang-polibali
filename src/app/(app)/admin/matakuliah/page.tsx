import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { MataKuliahManager } from "./MataKuliahForm";

export default async function MataKuliahPage() {
  await requireRole(["ADMIN"]);

  const mkList = await prisma.mataKuliah.findMany({
    include: { _count: { select: { kelas: true } } },
    orderBy: [{ semester: "asc" }, { kode: "asc" }],
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mata Kuliah"
        subtitle="Katalog mata kuliah (kode, SKS, semester kurikulum). Kelas yang berjalan dibuat lewat menu Mata Kuliah > Buat Kelas."
      />
      <MataKuliahManager
        mkList={mkList.map((mk) => ({
          id: mk.id,
          kode: mk.kode,
          nama: mk.nama,
          sks: mk.sks,
          semester: mk.semester,
          jumlahKelas: mk._count.kelas,
        }))}
      />
    </div>
  );
}

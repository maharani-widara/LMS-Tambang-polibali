import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { PageHeader } from "@/components/ui/PageHeader";
import { CpmkManager } from "./CpmkManager";

export default async function CpmkPage({ params }: { params: Promise<{ kelasId: string }> }) {
  const { kelasId } = await params;
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) redirect(`/courses/${kelasId}/materi`);

  const [cplOptions, cpmkList, tugasOptions, soalOptions] = await Promise.all([
    prisma.cpl.findMany({ orderBy: { kode: "asc" } }),
    prisma.cpmk.findMany({
      where: { kelasId },
      include: {
        cplMap: { include: { cpl: true } },
        tugasMap: { include: { tugas: true } },
        soalMap: { include: { soal: true } },
      },
      orderBy: { kode: "asc" },
    }),
    prisma.tugas.findMany({ where: { kelasId }, select: { id: true, judul: true } }),
    prisma.soal.findMany({ where: { kelasId }, select: { id: true, pertanyaan: true } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="CPMK & Pemetaan CPL"
        subtitle="Petakan tugas & soal ke CPMK, lalu CPMK ke CPL prodi. Capaian dihitung otomatis di halaman Nilai."
      />
      <CpmkManager
        kelasId={kelasId}
        cplOptions={cplOptions}
        cpmkList={cpmkList}
        tugasOptions={tugasOptions}
        soalOptions={soalOptions}
      />
    </div>
  );
}

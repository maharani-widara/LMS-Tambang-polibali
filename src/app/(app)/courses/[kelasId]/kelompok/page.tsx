import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { PageHeader } from "@/components/ui/PageHeader";
import { KelompokManager } from "./KelompokForms";

export default async function KelompokPage({ params }: { params: Promise<{ kelasId: string }> }) {
  const { kelasId } = await params;
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) redirect(`/courses/${kelasId}/tugas`);

  const [enrollments, kelompokList] = await Promise.all([
    prisma.kelasEnrollment.findMany({ where: { kelasId }, include: { mahasiswa: true } }),
    prisma.kelompok.findMany({
      where: { kelasId },
      include: { anggota: { include: { mahasiswa: true } } },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Kelompok Tugas" subtitle="Bentuk kelompok manual atau acak untuk tugas kelompok." />
      <KelompokManager
        kelasId={kelasId}
        mahasiswaList={enrollments.map((e) => ({
          id: e.mahasiswa.id,
          nim: e.mahasiswa.nim,
          namaLengkap: e.mahasiswa.namaLengkap,
        }))}
        kelompokList={kelompokList.map((k) => ({
          id: k.id,
          nama: k.nama,
          anggota: k.anggota.map((a) => ({
            id: a.mahasiswa.id,
            nim: a.mahasiswa.nim,
            namaLengkap: a.mahasiswa.namaLengkap,
          })),
        }))}
      />
    </div>
  );
}

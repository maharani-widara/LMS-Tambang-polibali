import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { PageHeader } from "@/components/ui/PageHeader";
import { PesertaManager } from "./PesertaManager";

export default async function PesertaPage({ params }: { params: Promise<{ kelasId: string }> }) {
  const { kelasId } = await params;
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) redirect(`/courses/${kelasId}/materi`);

  const [enrollments, allMahasiswa] = await Promise.all([
    prisma.kelasEnrollment.findMany({
      where: { kelasId },
      include: { mahasiswa: { include: { angkatan: true } } },
      orderBy: { mahasiswa: { namaLengkap: "asc" } },
    }),
    prisma.mahasiswa.findMany({
      where: { statusAktif: true },
      include: { angkatan: true },
      orderBy: { namaLengkap: "asc" },
    }),
  ]);

  const enrolledIds = new Set(enrollments.map((e) => e.mahasiswa.id));

  return (
    <div className="space-y-6">
      <PageHeader title="Peserta Kelas" subtitle={`${enrollments.length} mahasiswa terdaftar`} />
      <PesertaManager
        kelasId={kelasId}
        enrolled={enrollments.map((e) => ({
          id: e.mahasiswa.id,
          nim: e.mahasiswa.nim,
          namaLengkap: e.mahasiswa.namaLengkap,
          angkatan: String(e.mahasiswa.angkatan.tahun),
        }))}
        available={allMahasiswa
          .filter((m) => !enrolledIds.has(m.id))
          .map((m) => ({
            id: m.id,
            nim: m.nim,
            namaLengkap: m.namaLengkap,
            angkatan: String(m.angkatan.tahun),
          }))}
      />
    </div>
  );
}

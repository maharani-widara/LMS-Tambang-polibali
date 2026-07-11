import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { PageHeader } from "@/components/ui/PageHeader";
import { PresensiForm } from "./PresensiForm";

export default async function PresensiPertemuanPage({
  params,
}: {
  params: Promise<{ kelasId: string; pertemuanId: string }>;
}) {
  const { kelasId, pertemuanId } = await params;
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) redirect(`/courses/${kelasId}/presensi`);

  const pertemuan = await prisma.pertemuan.findUnique({ where: { id: pertemuanId } });
  if (!pertemuan || pertemuan.kelasId !== kelasId) notFound();

  const [enrollments, existing] = await Promise.all([
    prisma.kelasEnrollment.findMany({
      where: { kelasId },
      include: { mahasiswa: true },
      orderBy: { mahasiswa: { namaLengkap: "asc" } },
    }),
    prisma.presensi.findMany({ where: { pertemuanId } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title={`Presensi — Pertemuan ${pertemuan.nomor}`} subtitle={pertemuan.judul} />
      <PresensiForm
        kelasId={kelasId}
        pertemuanId={pertemuanId}
        mahasiswaList={enrollments.map((e) => ({
          id: e.mahasiswa.id,
          nim: e.mahasiswa.nim,
          namaLengkap: e.mahasiswa.namaLengkap,
        }))}
        existing={Object.fromEntries(existing.map((p) => [p.mahasiswaId, p.status]))}
      />
    </div>
  );
}

import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { MateriPertemuanCard } from "./MateriPertemuanCard";

export default async function MateriPage({ params }: { params: Promise<{ kelasId: string }> }) {
  const { kelasId } = await params;
  const { canEdit, mahasiswaId } = await getKelasContext(kelasId);

  const pertemuan = await prisma.pertemuan.findMany({
    where: { kelasId },
    orderBy: { nomor: "asc" },
    include: {
      materi: { include: { progress: true } },
    },
  });

  return (
    <div className="space-y-2">
      {pertemuan.map((p) => (
        <MateriPertemuanCard
          key={p.id}
          kelasId={kelasId}
          pertemuanId={p.id}
          nomor={p.nomor}
          judul={p.judul}
          canEdit={canEdit}
          isMahasiswa={!!mahasiswaId}
          tanggal={p.tanggal ? p.tanggal.toISOString() : null}
          videoConfLink={p.videoConfLink}
          videoConfLabel={p.videoConfLabel}
          materi={p.materi.map((m) => ({
            id: m.id,
            judul: m.judul,
            fileUrl: m.fileUrl,
            fileName: m.fileName,
            wajibDibaca: m.wajibDibaca,
            dibaca: mahasiswaId ? m.progress.some((pr) => pr.mahasiswaId === mahasiswaId && pr.dibaca) : false,
          }))}
        />
      ))}
    </div>
  );
}

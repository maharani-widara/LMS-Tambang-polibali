import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { CreateTugasForm } from "./CreateTugasForm";

export default async function NewTugasPage({ params }: { params: Promise<{ kelasId: string }> }) {
  const { kelasId } = await params;
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) redirect(`/courses/${kelasId}/tugas`);

  const pertemuanList = await prisma.pertemuan.findMany({
    where: { kelasId },
    orderBy: { nomor: "asc" },
    select: { id: true, nomor: true, judul: true },
  });

  return (
    <div className="space-y-6">
      <PageHeader title="Buat Tugas Baru" />
      <Card className="max-w-2xl p-6">
        <CreateTugasForm kelasId={kelasId} pertemuanList={pertemuanList} />
      </Card>
    </div>
  );
}

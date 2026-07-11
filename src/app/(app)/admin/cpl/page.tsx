import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { CplManager } from "./CplForm";

export default async function CplPage() {
  await requireRole(["ADMIN", "KAPRODI"]);
  const cplList = await prisma.cpl.findMany({ orderBy: { kode: "asc" } });

  return (
    <div className="space-y-6">
      <PageHeader
        title="CPL Program Studi"
        subtitle="Capaian Pembelajaran Lulusan tingkat prodi. Dosen memetakan CPMK kelas ke daftar ini."
      />
      <CplManager cplList={cplList} />
    </div>
  );
}

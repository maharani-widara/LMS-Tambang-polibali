import { requireRole } from "@/lib/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { ImportPanel } from "./ImportPanel";

export default async function ImportPage() {
  await requireRole(["ADMIN"]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Import Data Massal"
        subtitle="Unggah data mahasiswa, dosen, atau mata kuliah dari Excel/CSV. Pratinjau ditampilkan sebelum disimpan."
      />
      <ImportPanel type="mahasiswa" />
      <ImportPanel type="dosen" />
      <ImportPanel type="matakuliah" />
      <ImportPanel type="cpl" />
    </div>
  );
}

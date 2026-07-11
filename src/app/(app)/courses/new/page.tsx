import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createKelas } from "./actions";

export default async function NewCoursePage() {
  const session = await requireRole(["ADMIN", "DOSEN"]);
  const dosenList = session.user.role === "ADMIN" ? await prisma.dosen.findMany({ orderBy: { namaLengkap: "asc" } }) : [];

  return (
    <div className="space-y-6">
      <PageHeader title="Buat Kelas Baru" subtitle="Kelas dibuat lengkap dengan struktur pertemuan default." />
      <Card className="max-w-2xl p-6">
        <form action={createKelas} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Kode Mata Kuliah">
              <input name="kode" required placeholder="TBG21522" className="input" />
            </Field>
            <Field label="SKS">
              <input name="sks" type="number" min={1} max={6} required defaultValue={3} className="input" />
            </Field>
          </div>
          <Field label="Nama Mata Kuliah">
            <input name="nama" required placeholder="Tambang Terbuka" className="input" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Semester (kurikulum)">
              <input name="semester" type="number" min={1} max={6} required defaultValue={4} className="input" />
            </Field>
            <Field label="Jumlah Pertemuan">
              <input name="jumlahPertemuan" type="number" min={1} max={20} defaultValue={14} className="input" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Tahun Ajaran">
              <input name="tahunAjaran" required placeholder="2026/2027" className="input" />
            </Field>
            <Field label="Semester Berjalan">
              <select name="semesterEnum" className="input" defaultValue="Ganjil">
                <option value="Ganjil">Ganjil</option>
                <option value="Genap">Genap</option>
              </select>
            </Field>
          </div>
          {session.user.role === "ADMIN" && (
            <Field label="Dosen Pengampu">
              <select name="dosenId" required className="input">
                <option value="">Pilih dosen</option>
                {dosenList.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.namaLengkap} ({d.nip})
                  </option>
                ))}
              </select>
            </Field>
          )}
          <Button type="submit">Buat Kelas</Button>
        </form>
      </Card>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-ink-soft">{label}</span>
      {children}
    </label>
  );
}

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { createKuis } from "../actions";

export default async function NewKuisPage({ params }: { params: Promise<{ kelasId: string }> }) {
  const { kelasId } = await params;
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) redirect(`/courses/${kelasId}/kuis`);

  const [soalList, pertemuanList] = await Promise.all([
    prisma.soal.findMany({ where: { kelasId }, orderBy: { createdAt: "desc" } }),
    prisma.pertemuan.findMany({ where: { kelasId }, orderBy: { nomor: "asc" }, select: { id: true, nomor: true, judul: true } }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Buat Kuis Baru" />
      <Card className="max-w-2xl p-6">
        <form action={createKuis.bind(null, kelasId)} className="space-y-4">
          <Field label="Judul Kuis">
            <input name="judul" required placeholder="Kuis Pertemuan 8" className="input" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Waktu Mulai">
              <input name="waktuMulai" type="datetime-local" required className="input" />
            </Field>
            <Field label="Waktu Selesai">
              <input name="waktuSelesai" type="datetime-local" required className="input" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Durasi (menit)">
              <input name="durasiMenit" type="number" defaultValue={30} min={5} className="input" />
            </Field>
            <Field label="Maks. Percobaan">
              <input name="maksPercobaan" type="number" defaultValue={1} min={1} className="input" />
            </Field>
          </div>
          <Field label="Pertemuan (opsional)">
            <select name="pertemuanId" className="input" defaultValue="">
              <option value="">Tidak terkait pertemuan</option>
              {pertemuanList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nomor}. {p.judul}
                </option>
              ))}
            </select>
          </Field>

          <div>
            <span className="mb-2 block text-xs font-medium text-ink-soft">Pilih Soal dari Bank Soal</span>
            <div className="max-h-80 space-y-2 overflow-y-auto rounded-md border border-line p-2">
              {soalList.map((s) => (
                <label key={s.id} className="flex items-start gap-2 rounded p-2 hover:bg-bg">
                  <input type="checkbox" name="soalIds" value={s.id} className="mt-1 h-3.5 w-3.5" />
                  <div>
                    <Badge tone={s.tipe === "PILIHAN_GANDA" ? "amber" : "moss"} className="mb-1">
                      {s.tipe === "PILIHAN_GANDA" ? "PG" : "Esai"}
                    </Badge>
                    <p className="text-sm text-ink">{s.pertanyaan}</p>
                  </div>
                </label>
              ))}
              {soalList.length === 0 && (
                <p className="p-2 text-xs text-ink-soft">
                  Bank soal masih kosong. Tambahkan soal terlebih dahulu.
                </p>
              )}
            </div>
          </div>

          <Button type="submit">Buat Kuis</Button>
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

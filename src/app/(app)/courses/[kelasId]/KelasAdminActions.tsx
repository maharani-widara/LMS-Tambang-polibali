"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { updateKelas, deleteKelas } from "./actions";

type Dosen = { id: string; namaLengkap: string; nip: string };

export function KelasAdminActions({
  kelasId,
  isAdmin,
  canEdit,
  tahunAjaran,
  semesterEnum,
  kapasitas,
  dosenId,
  dosenOptions,
  namaMataKuliah,
  kodeMataKuliah,
}: {
  kelasId: string;
  isAdmin: boolean;
  canEdit: boolean;
  tahunAjaran: string;
  semesterEnum: string;
  kapasitas: number;
  dosenId: string;
  dosenOptions: Dosen[];
  namaMataKuliah: string;
  kodeMataKuliah: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [editError, setEditError] = useState<string | null>(null);

  if (!canEdit) return null;

  if (editing) {
    return (
      <Card className="mb-4 p-4">
        <form
          action={async (fd) => {
            const result = await updateKelas(kelasId, fd);
            if (result?.error) { setEditError(result.error); return; }
            setEditError(null);
            setEditing(false);
          }}
          className="space-y-2"
        >
          <div className="flex flex-wrap items-end gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-ink-soft">Tahun Ajaran</span>
              <input name="tahunAjaran" required defaultValue={tahunAjaran} className="input w-32" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-ink-soft">Semester Berjalan</span>
              <select name="semesterEnum" defaultValue={semesterEnum} className="input">
                <option value="Ganjil">Ganjil</option>
                <option value="Genap">Genap</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-ink-soft">Kapasitas</span>
              <input name="kapasitas" type="number" min={1} defaultValue={kapasitas} className="input w-24" />
            </label>
            {isAdmin && (
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-ink-soft">Dosen Pengampu</span>
                <select name="dosenId" defaultValue={dosenId} className="input">
                  {dosenOptions.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.namaLengkap} ({d.nip})
                    </option>
                  ))}
                </select>
              </label>
            )}
            <Button type="submit" size="sm">Simpan</Button>
            <Button type="button" variant="secondary" size="sm" onClick={() => setEditing(false)}>
              Batal
            </Button>
          </div>
          {editError && <p className="text-xs text-clay">{editError}</p>}
        </form>
      </Card>
    );
  }

  return (
    <div className="mb-4 flex items-center gap-2">
      <Button size="sm" variant="secondary" onClick={() => setEditing(true)}>
        <Pencil size={13} /> Edit Kelas
      </Button>
      {isAdmin && (
        <Button
          size="sm"
          variant="secondary"
          disabled={isPending}
          onClick={() => {
            if (
              !confirm(
                `Hapus permanen kelas ${kodeMataKuliah} — ${namaMataKuliah} (${tahunAjaran} ${semesterEnum})?\n\nSeluruh materi, tugas, kuis, presensi, forum, nilai, dan data peserta di kelas ini akan ikut terhapus dan tidak bisa dikembalikan.`
              )
            )
              return;
            setError(null);
            startTransition(async () => {
              const result = await deleteKelas(kelasId);
              if (result?.error) { setError(result.error); return; }
              router.push("/courses");
            });
          }}
        >
          <Trash2 size={13} /> Hapus Kelas
        </Button>
      )}
      {error && <p className="text-xs text-clay">{error}</p>}
    </div>
  );
}

"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createAgenda } from "./actions";

export function AgendaForm({ kelasOptions }: { kelasOptions: { id: string; label: string }[] }) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus size={13} /> Tambah Agenda
      </Button>
    );
  }

  return (
    <Card className="p-4">
      <form
        action={async (fd) => {
          await createAgenda(fd);
          setOpen(false);
        }}
        className="space-y-3"
      >
        <div className="grid grid-cols-2 gap-3">
          <input name="judul" required placeholder="Judul agenda" className="input" />
          <select name="tipe" className="input" defaultValue="LAINNYA">
            <option value="KULIAH">Kuliah</option>
            <option value="UTS">UTS</option>
            <option value="UAS">UAS</option>
            <option value="LIBUR">Libur</option>
            <option value="YUDISIUM">Yudisium</option>
            <option value="LAINNYA">Lainnya</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input name="tanggalMulai" type="date" required className="input" />
          <input name="tanggalSelesai" type="date" className="input" />
        </div>
        {kelasOptions.length > 0 && (
          <select name="kelasId" className="input" defaultValue="">
            <option value="">Agenda umum (semua prodi)</option>
            {kelasOptions.map((k) => (
              <option key={k.id} value={k.id}>
                {k.label}
              </option>
            ))}
          </select>
        )}
        <textarea name="deskripsi" rows={2} placeholder="Deskripsi (opsional)" className="input" />
        <div className="flex gap-2">
          <Button type="submit" size="sm">Simpan</Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(false)}>
            Batal
          </Button>
        </div>
      </form>
    </Card>
  );
}

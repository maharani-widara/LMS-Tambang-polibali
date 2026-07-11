"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createPengumuman } from "./actions";

export function PengumumanForm({ kelasOptions }: { kelasOptions: { id: string; label: string }[] }) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus size={13} /> Buat Pengumuman
      </Button>
    );
  }

  return (
    <Card className="p-4">
      <form
        action={async (fd) => {
          await createPengumuman(fd);
          setOpen(false);
        }}
        className="space-y-3"
      >
        <input name="judul" required placeholder="Judul pengumuman" className="input" />
        {kelasOptions.length > 0 && (
          <select name="kelasId" className="input" defaultValue="">
            <option value="">Pengumuman umum (semua prodi)</option>
            {kelasOptions.map((k) => (
              <option key={k.id} value={k.id}>
                {k.label}
              </option>
            ))}
          </select>
        )}
        <textarea name="isi" required rows={3} placeholder="Isi pengumuman" className="input" />
        <div className="flex gap-2">
          <Button type="submit" size="sm">Terbitkan</Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(false)}>
            Batal
          </Button>
        </div>
      </form>
    </Card>
  );
}

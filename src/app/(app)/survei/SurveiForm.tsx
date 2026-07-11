"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createSurvei } from "./actions";

type Kelas = { id: string; label: string };

export function SurveiForm({ kelasOptions }: { kelasOptions: Kelas[] }) {
  const [open, setOpen] = useState(false);
  const [pertanyaan, setPertanyaan] = useState<{ tipe: "SKALA" | "ESAI" }[]>([{ tipe: "SKALA" }]);

  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus size={13} /> Buat Survei Evaluasi
      </Button>
    );
  }

  return (
    <Card className="p-4">
      <form
        action={async (fd) => {
          await createSurvei(fd);
        }}
        className="space-y-3"
      >
        <select name="kelasId" required className="input" defaultValue="">
          <option value="">Pilih mata kuliah</option>
          {kelasOptions.map((k) => (
            <option key={k.id} value={k.id}>{k.label}</option>
          ))}
        </select>
        <input name="judul" required placeholder="Judul survei (mis. Evaluasi Akhir Semester Ganjil 2026/2027)" className="input" />
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-xs text-ink-soft">Buka</span>
            <input name="bukaAt" type="datetime-local" required className="input" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-ink-soft">Tutup</span>
            <input name="tutupAt" type="datetime-local" required className="input" />
          </label>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-ink-soft">Pertanyaan</span>
            <button
              type="button"
              onClick={() => setPertanyaan((p) => [...p, { tipe: "SKALA" }])}
              className="flex items-center gap-1 text-xs text-amber hover:underline"
            >
              <Plus size={12} /> Tambah pertanyaan
            </button>
          </div>
          <div className="space-y-2">
            {pertanyaan.map((p, i) => (
              <div key={i} className="flex gap-2">
                <input name="pertanyaan" required placeholder={`Pertanyaan ${i + 1}`} className="input flex-1" />
                <select
                  name="pertanyaanTipe"
                  value={p.tipe}
                  onChange={(e) =>
                    setPertanyaan((prev) => prev.map((x, idx) => (idx === i ? { tipe: e.target.value as "SKALA" | "ESAI" } : x)))
                  }
                  className="input w-32"
                >
                  <option value="SKALA">Skala 1-5</option>
                  <option value="ESAI">Esai</option>
                </select>
                {pertanyaan.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setPertanyaan((prev) => prev.filter((_, idx) => idx !== i))}
                    className="rounded p-2 text-ink-soft hover:text-clay"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <Button type="submit" size="sm">Terbitkan Survei</Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
        </div>
      </form>
    </Card>
  );
}

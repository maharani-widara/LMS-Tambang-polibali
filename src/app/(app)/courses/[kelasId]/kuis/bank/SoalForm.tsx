"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createSoal } from "./actions";

export function SoalForm({ kelasId }: { kelasId: string }) {
  const [open, setOpen] = useState(false);
  const [tipe, setTipe] = useState<"PILIHAN_GANDA" | "ESAI">("PILIHAN_GANDA");
  const [opsi, setOpsi] = useState(["", ""]);

  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus size={13} /> Tambah Soal
      </Button>
    );
  }

  return (
    <form
      action={async (fd) => {
        await createSoal(kelasId, fd);
        setOpen(false);
        setOpsi(["", ""]);
      }}
      className="space-y-3 rounded-md border border-line p-4"
    >
      <div className="flex gap-4">
        <label className="flex items-center gap-1.5 text-xs">
          <input
            type="radio"
            name="tipe"
            value="PILIHAN_GANDA"
            checked={tipe === "PILIHAN_GANDA"}
            onChange={() => setTipe("PILIHAN_GANDA")}
          />
          Pilihan Ganda
        </label>
        <label className="flex items-center gap-1.5 text-xs">
          <input
            type="radio"
            name="tipe"
            value="ESAI"
            checked={tipe === "ESAI"}
            onChange={() => setTipe("ESAI")}
          />
          Esai
        </label>
      </div>

      <textarea name="pertanyaan" required rows={2} placeholder="Pertanyaan" className="input" />

      {tipe === "PILIHAN_GANDA" && (
        <div className="space-y-2">
          {opsi.map((_, i) => (
            <div key={i} className="flex items-center gap-2">
              <input type="radio" name="jawabanBenar" value={i} defaultChecked={i === 0} />
              <input name="opsi" placeholder={`Opsi ${i + 1}`} className="input flex-1" />
              {opsi.length > 2 && (
                <button
                  type="button"
                  onClick={() => setOpsi((o) => o.filter((_, idx) => idx !== i))}
                  className="rounded p-1 text-ink-soft hover:text-clay"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={() => setOpsi((o) => [...o, ""])}
            className="text-xs text-amber hover:underline"
          >
            + Tambah opsi
          </button>
          <p className="text-[11px] text-ink-soft">Pilih radio di samping opsi untuk menandai jawaban benar.</p>
        </div>
      )}

      <label className="block w-32">
        <span className="mb-1.5 block text-xs font-medium text-ink-soft">Bobot</span>
        <input name="bobot" type="number" defaultValue={10} min={1} className="input" />
      </label>

      <div className="flex gap-2">
        <Button type="submit" size="sm">Simpan Soal</Button>
        <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(false)}>
          Batal
        </Button>
      </div>
    </form>
  );
}

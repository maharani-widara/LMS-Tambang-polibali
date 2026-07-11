"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { createTugas } from "../actions";

type Pertemuan = { id: string; nomor: number; judul: string };

export function CreateTugasForm({ kelasId, pertemuanList }: { kelasId: string; pertemuanList: Pertemuan[] }) {
  const [rubrik, setRubrik] = useState<{ nama: string; skorMaks: number }[]>([]);

  return (
    <form action={createTugas.bind(null, kelasId)} className="space-y-4">
      <Field label="Judul Tugas">
        <input name="judul" required placeholder="Laporan Praktikum Geometri Lereng" className="input" />
      </Field>
      <Field label="Deskripsi">
        <textarea name="deskripsi" rows={4} className="input" placeholder="Instruksi pengerjaan tugas..." />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Tipe Tugas">
          <select name="tipe" className="input" defaultValue="INDIVIDU">
            <option value="INDIVIDU">Individu</option>
            <option value="KELOMPOK">Kelompok</option>
          </select>
        </Field>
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
      </div>
      <Field label="Deadline">
        <input name="deadline" type="datetime-local" required className="input" />
      </Field>

      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-ink-soft">Rubrik Penilaian (opsional)</span>
          <button
            type="button"
            onClick={() => setRubrik((r) => [...r, { nama: "", skorMaks: 100 }])}
            className="flex items-center gap-1 text-xs text-amber hover:underline"
          >
            <Plus size={12} /> Tambah kriteria
          </button>
        </div>
        <div className="space-y-2">
          {rubrik.map((_, i) => (
            <div key={i} className="flex gap-2">
              <input
                name="rubrikNama"
                placeholder="Nama kriteria (mis. Ketepatan analisis)"
                className="input flex-1"
              />
              <input
                name="rubrikSkorMaks"
                type="number"
                defaultValue={100}
                min={1}
                className="input w-24"
              />
              <button
                type="button"
                onClick={() => setRubrik((r) => r.filter((_, idx) => idx !== i))}
                className="rounded p-2 text-ink-soft hover:bg-clay/10 hover:text-clay"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
        {rubrik.length === 0 && (
          <p className="text-xs text-ink-soft">
            Tanpa rubrik, dosen memberi nilai akhir langsung saat menilai tugas.
          </p>
        )}
      </div>

      <Button type="submit">Buat Tugas</Button>
    </form>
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

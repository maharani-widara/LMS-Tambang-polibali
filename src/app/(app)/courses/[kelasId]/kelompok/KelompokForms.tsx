"use client";

import { useState, useTransition } from "react";
import { Plus, Shuffle, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createKelompokManual, generateKelompokAcak, deleteKelompok } from "./actions";

type Mahasiswa = { id: string; nim: string; namaLengkap: string };
type Kelompok = { id: string; nama: string; anggota: Mahasiswa[] };

export function KelompokManager({
  kelasId,
  mahasiswaList,
  kelompokList,
}: {
  kelasId: string;
  mahasiswaList: Mahasiswa[];
  kelompokList: Kelompok[];
}) {
  const [showManual, setShowManual] = useState(false);
  const [isPending, startTransition] = useTransition();

  const assigned = new Set(kelompokList.flatMap((k) => k.anggota.map((a) => a.id)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={() => setShowManual((s) => !s)}>
          <Plus size={13} /> Kelompok Manual
        </Button>
        <form
          action={async (fd) => {
            await generateKelompokAcak(kelasId, fd);
          }}
          className="flex items-center gap-2"
        >
          <input
            name="jumlahKelompok"
            type="number"
            min={2}
            max={20}
            defaultValue={4}
            className="input w-20"
          />
          <Button type="submit" variant="secondary" size="sm">
            <Shuffle size={13} /> Buat Otomatis (Acak)
          </Button>
        </form>
      </div>

      {showManual && (
        <Card className="p-4">
          <form
            action={async (fd) => {
              await createKelompokManual(kelasId, fd);
              setShowManual(false);
            }}
            className="space-y-3"
          >
            <input name="nama" required placeholder="Nama kelompok" className="input" />
            <div className="max-h-56 space-y-1 overflow-y-auto rounded-md border border-line p-2">
              {mahasiswaList.map((m) => (
                <label key={m.id} className="flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-bg">
                  <input type="checkbox" name="mahasiswaIds" value={m.id} className="h-3.5 w-3.5" />
                  <span className="font-mono text-xs text-ink-soft">{m.nim}</span>
                  <span className="text-ink">{m.namaLengkap}</span>
                </label>
              ))}
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm">Simpan Kelompok</Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => setShowManual(false)}>
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {kelompokList.map((k) => (
          <Card key={k.id} className="p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-sm font-semibold text-ink">{k.nama}</p>
              <button
                disabled={isPending}
                onClick={() => startTransition(() => deleteKelompok(kelasId, k.id))}
                className="rounded p-1 text-ink-soft hover:bg-clay/10 hover:text-clay"
              >
                <Trash2 size={13} />
              </button>
            </div>
            <ul className="space-y-1">
              {k.anggota.map((a) => (
                <li key={a.id} className="text-xs text-ink-soft">
                  <span className="font-mono">{a.nim}</span> — {a.namaLengkap}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>

      {mahasiswaList.some((m) => !assigned.has(m.id)) && (
        <p className="text-xs text-ink-soft">
          Belum masuk kelompok:{" "}
          {mahasiswaList
            .filter((m) => !assigned.has(m.id))
            .map((m) => m.namaLengkap)
            .join(", ")}
        </p>
      )}
    </div>
  );
}

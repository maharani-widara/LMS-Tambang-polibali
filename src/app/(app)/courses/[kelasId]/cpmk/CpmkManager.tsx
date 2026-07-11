"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, Link2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  createCpmk,
  deleteCpmk,
  linkTugasCpmk,
  unlinkTugasCpmk,
  linkSoalCpmk,
  unlinkSoalCpmk,
} from "./actions";

type Cpl = { id: string; kode: string };
type TugasMap = { id: string; bobot: number; tugas: { id: string; judul: string } };
type SoalMap = { id: string; bobot: number; soal: { id: string; pertanyaan: string } };
type Cpmk = {
  id: string;
  kode: string;
  deskripsi: string;
  cplMap: { id: string; bobot: number; cpl: Cpl }[];
  tugasMap: TugasMap[];
  soalMap: SoalMap[];
};

export function CpmkManager({
  kelasId,
  cplOptions,
  cpmkList,
  tugasOptions,
  soalOptions,
}: {
  kelasId: string;
  cplOptions: Cpl[];
  cpmkList: Cpmk[];
  tugasOptions: { id: string; judul: string }[];
  soalOptions: { id: string; pertanyaan: string }[];
}) {
  const [showForm, setShowForm] = useState(false);
  const [selectedCpl, setSelectedCpl] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-4">
      <Button size="sm" onClick={() => setShowForm((s) => !s)}>
        <Plus size={13} /> Tambah CPMK
      </Button>

      {showForm && (
        <Card className="p-4">
          <form
            action={async (fd) => {
              await createCpmk(kelasId, fd);
              setShowForm(false);
              setSelectedCpl([]);
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-4 gap-3">
              <input name="kode" required placeholder="CPMK-1" className="input" />
              <input name="deskripsi" required placeholder="Deskripsi capaian mata kuliah" className="input col-span-3" />
            </div>
            <div>
              <p className="mb-1.5 text-xs font-medium text-ink-soft">Petakan ke CPL (dengan bobot)</p>
              <div className="space-y-1.5">
                {cplOptions.map((c) => {
                  const active = selectedCpl.includes(c.id);
                  return (
                    <div key={c.id} className="flex items-center gap-2">
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={active}
                          onChange={() =>
                            setSelectedCpl((s) => (active ? s.filter((id) => id !== c.id) : [...s, c.id]))
                          }
                        />
                        {active && <input type="hidden" name="cplIds" value={c.id} />}
                        <Badge tone="amber">{c.kode}</Badge>
                      </label>
                      {active && (
                        <input name="cplBobot" type="number" defaultValue={1} min={0.1} step={0.1} className="input w-20" />
                      )}
                    </div>
                  );
                })}
                {cplOptions.length === 0 && (
                  <p className="text-xs text-ink-soft">Belum ada CPL prodi. Minta Admin/Kaprodi menambahkan di menu CPL Prodi.</p>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm">Simpan CPMK</Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => setShowForm(false)}>Batal</Button>
            </div>
          </form>
        </Card>
      )}

      <div className="space-y-3">
        {cpmkList.map((cpmk) => (
          <Card key={cpmk.id} className="p-4">
            <div className="mb-2 flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone="moss">{cpmk.kode}</Badge>
                  {cpmk.cplMap.map((m) => (
                    <Badge key={m.id} tone="amber">{m.cpl.kode} ×{m.bobot}</Badge>
                  ))}
                </div>
                <p className="mt-1 text-sm text-ink">{cpmk.deskripsi}</p>
              </div>
              <button
                disabled={isPending}
                onClick={() => startTransition(() => deleteCpmk(kelasId, cpmk.id))}
                className="rounded p-1 text-ink-soft hover:bg-clay/10 hover:text-clay"
              >
                <Trash2 size={13} />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 border-t border-line pt-3 sm:grid-cols-2">
              <div>
                <p className="mb-1.5 flex items-center gap-1 text-xs font-medium text-ink-soft">
                  <Link2 size={11} /> Tugas terkait
                </p>
                <div className="space-y-1">
                  {cpmk.tugasMap.map((tm) => (
                    <div key={tm.id} className="flex items-center justify-between rounded bg-bg px-2 py-1 text-xs">
                      <span className="truncate text-ink">{tm.tugas.judul} (bobot {tm.bobot})</span>
                      <button
                        onClick={() => startTransition(() => unlinkTugasCpmk(kelasId, tm.id))}
                        className="text-ink-soft hover:text-clay"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  ))}
                </div>
                <form action={linkTugasCpmk.bind(null, kelasId, cpmk.id)} className="mt-1.5 flex gap-1.5">
                  <select name="tugasId" required className="input flex-1 text-xs" defaultValue="">
                    <option value="">Pilih tugas...</option>
                    {tugasOptions.map((t) => (
                      <option key={t.id} value={t.id}>{t.judul}</option>
                    ))}
                  </select>
                  <input name="bobot" type="number" defaultValue={1} min={0.1} step={0.1} className="input w-16 text-xs" />
                  <Button type="submit" size="sm" variant="secondary">+</Button>
                </form>
              </div>

              <div>
                <p className="mb-1.5 flex items-center gap-1 text-xs font-medium text-ink-soft">
                  <Link2 size={11} /> Soal terkait
                </p>
                <div className="space-y-1">
                  {cpmk.soalMap.map((sm) => (
                    <div key={sm.id} className="flex items-center justify-between rounded bg-bg px-2 py-1 text-xs">
                      <span className="truncate text-ink">{sm.soal.pertanyaan} (bobot {sm.bobot})</span>
                      <button
                        onClick={() => startTransition(() => unlinkSoalCpmk(kelasId, sm.id))}
                        className="text-ink-soft hover:text-clay"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  ))}
                </div>
                <form action={linkSoalCpmk.bind(null, kelasId, cpmk.id)} className="mt-1.5 flex gap-1.5">
                  <select name="soalId" required className="input flex-1 text-xs" defaultValue="">
                    <option value="">Pilih soal...</option>
                    {soalOptions.map((s) => (
                      <option key={s.id} value={s.id}>{s.pertanyaan}</option>
                    ))}
                  </select>
                  <input name="bobot" type="number" defaultValue={1} min={0.1} step={0.1} className="input w-16 text-xs" />
                  <Button type="submit" size="sm" variant="secondary">+</Button>
                </form>
              </div>
            </div>
          </Card>
        ))}
        {cpmkList.length === 0 && (
          <Card className="p-6 text-center text-sm text-ink-soft">Belum ada CPMK untuk kelas ini.</Card>
        )}
      </div>
    </div>
  );
}

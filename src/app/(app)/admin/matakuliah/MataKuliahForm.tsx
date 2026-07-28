"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, Pencil } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { createMataKuliah, updateMataKuliah, deleteMataKuliah } from "./actions";

type MataKuliah = { id: string; kode: string; nama: string; sks: number; semester: number; jumlahKelas: number };

export function MataKuliahManager({ mkList }: { mkList: MataKuliah[] }) {
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <Button size="sm" onClick={() => setOpen((s) => !s)}>
        <Plus size={13} /> Tambah Mata Kuliah
      </Button>

      {open && (
        <Card className="p-4">
          <form
            action={async (fd) => {
              const result = await createMataKuliah(fd);
              if (result?.error) { setFormError(result.error); return; }
              setFormError(null);
              setOpen(false);
            }}
            className="space-y-2"
          >
            <div className="grid grid-cols-4 gap-3">
              <input name="kode" required placeholder="Kode (TBG21522)" className="input" />
              <input name="nama" required placeholder="Nama mata kuliah" className="input col-span-2" />
              <input name="sks" type="number" min={1} max={6} required placeholder="SKS" className="input" />
              <input name="semester" type="number" min={1} max={6} required placeholder="Semester" className="input" />
            </div>
            {formError && <p className="text-xs text-clay">{formError}</p>}
            <div className="flex gap-2">
              <Button type="submit" size="sm">Simpan</Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
            </div>
          </form>
        </Card>
      )}

      {rowError && <p className="text-xs text-clay">{rowError}</p>}

      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-bg">
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Kode</th>
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Nama</th>
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">SKS</th>
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Semester</th>
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Kelas Berjalan</th>
              <th className="px-4 py-2.5"></th>
            </tr>
          </thead>
          <tbody>
            {mkList.map((mk) =>
              editId === mk.id ? (
                <EditRow key={mk.id} mk={mk} onDone={() => setEditId(null)} />
              ) : (
                <tr key={mk.id} className="border-t border-line">
                  <td className="px-4 py-2.5 font-mono text-xs text-ink-soft">{mk.kode}</td>
                  <td className="px-4 py-2.5 text-ink">{mk.nama}</td>
                  <td className="px-4 py-2.5 text-ink-soft">{mk.sks}</td>
                  <td className="px-4 py-2.5 text-ink-soft">{mk.semester}</td>
                  <td className="px-4 py-2.5">
                    <Badge tone={mk.jumlahKelas > 0 ? "amber" : "line"}>{mk.jumlahKelas} kelas</Badge>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => setEditId(mk.id)} className="rounded p-1 text-ink-soft hover:bg-line" aria-label="Ubah">
                        <Pencil size={13} />
                      </button>
                      <button
                        disabled={isPending}
                        onClick={() => {
                          if (!confirm(`Hapus mata kuliah ${mk.kode} — ${mk.nama} dari katalog?`)) return;
                          setRowError(null);
                          startTransition(async () => {
                            const result = await deleteMataKuliah(mk.id);
                            if (result?.error) setRowError(result.error);
                          });
                        }}
                        className="rounded p-1 text-ink-soft hover:bg-clay/10 hover:text-clay"
                        aria-label="Hapus"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            )}
            {mkList.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-ink-soft">Belum ada mata kuliah.</td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

function EditRow({ mk, onDone }: { mk: MataKuliah; onDone: () => void }) {
  const [error, setError] = useState<string | null>(null);
  return (
    <tr className="border-t border-line bg-bg">
      <td colSpan={6} className="px-4 py-3">
        <form
          action={async (fd) => {
            const result = await updateMataKuliah(mk.id, fd);
            if (result?.error) { setError(result.error); return; }
            setError(null);
            onDone();
          }}
          className="space-y-2"
        >
          <div className="flex flex-wrap items-center gap-2">
            <input name="kode" required defaultValue={mk.kode} className="input w-32" />
            <input name="nama" required defaultValue={mk.nama} className="input flex-1 min-w-[160px]" />
            <input name="sks" type="number" min={1} max={6} required defaultValue={mk.sks} className="input w-20" />
            <input name="semester" type="number" min={1} max={6} required defaultValue={mk.semester} className="input w-24" />
            <Button type="submit" size="sm">Simpan</Button>
            <Button type="button" variant="secondary" size="sm" onClick={onDone}>Batal</Button>
          </div>
          {error && <p className="text-xs text-clay">{error}</p>}
        </form>
      </td>
    </tr>
  );
}

"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, Pencil } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { createCpl, updateCpl, deleteCpl } from "./actions";

type Cpl = { id: string; kode: string; deskripsi: string };

export function CplManager({ cplList }: { cplList: Cpl[] }) {
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-4">
      <Button size="sm" onClick={() => setOpen((s) => !s)}>
        <Plus size={13} /> Tambah CPL
      </Button>

      {open && (
        <Card className="p-4">
          <form
            action={async (fd) => {
              await createCpl(fd);
              setOpen(false);
            }}
            className="space-y-3"
          >
            <div className="grid grid-cols-4 gap-3">
              <input name="kode" required placeholder="CPL-1" className="input" />
              <input name="deskripsi" required placeholder="Deskripsi capaian pembelajaran lulusan" className="input col-span-3" />
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm">Simpan</Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
            </div>
          </form>
        </Card>
      )}

      {error && <p className="text-xs text-clay">{error}</p>}

      <div className="space-y-2">
        {cplList.map((c) =>
          editId === c.id ? (
            <Card key={c.id} className="p-4">
              <form
                action={async (fd) => {
                  await updateCpl(c.id, fd);
                  setEditId(null);
                }}
                className="space-y-3"
              >
                <div className="grid grid-cols-4 gap-3">
                  <input name="kode" required defaultValue={c.kode} className="input" />
                  <input name="deskripsi" required defaultValue={c.deskripsi} className="input col-span-3" />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" size="sm">Simpan</Button>
                  <Button type="button" variant="secondary" size="sm" onClick={() => setEditId(null)}>
                    Batal
                  </Button>
                </div>
              </form>
            </Card>
          ) : (
            <Card key={c.id} className="flex items-center justify-between p-3.5">
              <div className="flex items-center gap-2">
                <Badge tone="amber">{c.kode}</Badge>
                <span className="text-sm text-ink">{c.deskripsi}</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setEditId(c.id)}
                  className="rounded p-1 text-ink-soft hover:bg-line"
                  aria-label="Ubah"
                >
                  <Pencil size={13} />
                </button>
                <button
                  disabled={isPending}
                  onClick={() => {
                    if (!confirm(`Hapus CPL ${c.kode}? Pemetaan CPMK ke CPL ini juga akan ikut terhapus.`)) return;
                    setError(null);
                    startTransition(async () => {
                      try {
                        await deleteCpl(c.id);
                      } catch (e) {
                        setError(e instanceof Error ? e.message : "Gagal menghapus CPL.");
                      }
                    });
                  }}
                  className="rounded p-1 text-ink-soft hover:bg-clay/10 hover:text-clay"
                  aria-label="Hapus"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </Card>
          )
        )}
        {cplList.length === 0 && <Card className="p-6 text-center text-sm text-ink-soft">Belum ada CPL prodi.</Card>}
      </div>
    </div>
  );
}

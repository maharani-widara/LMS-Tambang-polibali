"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ajukanTA, ajukanPKL } from "./actions";

export function AjukanTAForm() {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus size={13} /> Ajukan Judul TA
      </Button>
    );
  }
  return (
    <Card className="p-4">
      <form action={async (fd) => { await ajukanTA(fd); setOpen(false); }} className="space-y-3">
        <input name="judul" required placeholder="Judul Tugas Akhir" className="input" />
        <textarea name="abstraksi" rows={3} placeholder="Abstraksi singkat (opsional)" className="input" />
        <div className="flex gap-2">
          <Button type="submit" size="sm">Ajukan</Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
        </div>
      </form>
    </Card>
  );
}

export function AjukanPKLForm() {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus size={13} /> Ajukan Lokasi PKL
      </Button>
    );
  }
  return (
    <Card className="p-4">
      <form action={async (fd) => { await ajukanPKL(fd); setOpen(false); }} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <input name="perusahaan" required placeholder="Nama perusahaan" className="input" />
          <input name="lokasi" required placeholder="Lokasi" className="input" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-xs text-ink-soft">Tanggal Mulai</span>
            <input name="tanggalMulai" type="date" className="input" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-ink-soft">Tanggal Selesai</span>
            <input name="tanggalSelesai" type="date" className="input" />
          </label>
        </div>
        <div className="flex gap-2">
          <Button type="submit" size="sm">Ajukan</Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
        </div>
      </form>
    </Card>
  );
}

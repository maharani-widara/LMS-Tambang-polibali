"use client";

import { useState, useTransition } from "react";
import { Plus, Power } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { createAngkatan, createMahasiswaManual, createDosenManual, toggleUserActive } from "./actions";

export function AngkatanForm() {
  const [open, setOpen] = useState(false);
  if (!open) return <Button size="sm" onClick={() => setOpen(true)}><Plus size={13} /> Angkatan Baru</Button>;
  return (
    <form action={async (fd) => { await createAngkatan(fd); setOpen(false); }} className="flex items-center gap-2">
      <input name="tahun" type="number" required placeholder="2026" className="input w-32" />
      <Button type="submit" size="sm">Simpan</Button>
      <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
    </form>
  );
}

export function MahasiswaManualForm({ angkatanOptions }: { angkatanOptions: { id: string; tahun: number }[] }) {
  const [open, setOpen] = useState(false);
  if (!open) return <Button size="sm" onClick={() => setOpen(true)}><Plus size={13} /> Tambah Mahasiswa</Button>;
  return (
    <Card className="p-4">
      <form action={async (fd) => { await createMahasiswaManual(fd); setOpen(false); }} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <input name="nim" required placeholder="NIM" className="input" />
          <input name="namaLengkap" required placeholder="Nama Lengkap" className="input" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <select name="angkatanId" required className="input" defaultValue="">
            <option value="">Pilih angkatan</option>
            {angkatanOptions.map((a) => (
              <option key={a.id} value={a.id}>{a.tahun}</option>
            ))}
          </select>
          <input name="semesterSaatIni" type="number" min={1} max={6} defaultValue={1} placeholder="Semester" className="input" />
        </div>
        <input name="email" type="email" placeholder="Email (opsional, default NIM@student.polibali.ac.id)" className="input" />
        <p className="text-xs text-ink-soft">Kata sandi default = NIM.</p>
        <div className="flex gap-2">
          <Button type="submit" size="sm">Simpan</Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
        </div>
      </form>
    </Card>
  );
}

export function DosenManualForm() {
  const [open, setOpen] = useState(false);
  if (!open) return <Button size="sm" onClick={() => setOpen(true)}><Plus size={13} /> Tambah Dosen</Button>;
  return (
    <Card className="p-4">
      <form action={async (fd) => { await createDosenManual(fd); setOpen(false); }} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <input name="nip" required placeholder="NIP/NIDN" className="input" />
          <input name="namaLengkap" required placeholder="Nama Lengkap" className="input" />
        </div>
        <input name="email" type="email" placeholder="Email (opsional, default NIP@polibali.ac.id)" className="input" />
        <p className="text-xs text-ink-soft">Kata sandi default = NIP.</p>
        <div className="flex gap-2">
          <Button type="submit" size="sm">Simpan</Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
        </div>
      </form>
    </Card>
  );
}

export function ToggleActiveButton({ userId, isActive }: { userId: string; isActive: boolean }) {
  const [isPending, startTransition] = useTransition();
  return (
    <button
      disabled={isPending}
      onClick={() => startTransition(() => toggleUserActive(userId))}
      className="flex items-center gap-1"
    >
      <Badge tone={isActive ? "moss" : "clay"}>
        <Power size={10} className="mr-1 inline" />
        {isActive ? "Aktif" : "Nonaktif"}
      </Badge>
    </button>
  );
}

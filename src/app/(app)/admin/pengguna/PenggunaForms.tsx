"use client";

import { useState, useTransition } from "react";
import { Plus, Power, Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import {
  createAngkatan,
  createMahasiswaManual,
  createDosenManual,
  toggleUserActive,
  updateMahasiswa,
  updateDosen,
  deleteMahasiswa,
  deleteDosen,
} from "./actions";

export function AngkatanForm() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!open) return <Button size="sm" onClick={() => setOpen(true)}><Plus size={13} /> Angkatan Baru</Button>;
  return (
    <div className="space-y-1">
      <form
        action={async (fd) => {
          const result = await createAngkatan(fd);
          if (result?.error) { setError(result.error); return; }
          setError(null);
          setOpen(false);
        }}
        className="flex items-center gap-2"
      >
        <input name="tahun" type="number" required placeholder="2026" className="input w-32" />
        <Button type="submit" size="sm">Simpan</Button>
        <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
      </form>
      {error && <p className="text-xs text-clay">{error}</p>}
    </div>
  );
}

export function MahasiswaManualForm({ angkatanOptions }: { angkatanOptions: { id: string; tahun: number }[] }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!open) return <Button size="sm" onClick={() => setOpen(true)}><Plus size={13} /> Tambah Mahasiswa</Button>;
  return (
    <Card className="p-4">
      <form
        action={async (fd) => {
          const result = await createMahasiswaManual(fd);
          if (result?.error) { setError(result.error); return; }
          setError(null);
          setOpen(false);
        }}
        className="space-y-3"
      >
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
        {error && <p className="text-xs text-clay">{error}</p>}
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
  const [error, setError] = useState<string | null>(null);
  if (!open) return <Button size="sm" onClick={() => setOpen(true)}><Plus size={13} /> Tambah Dosen</Button>;
  return (
    <Card className="p-4">
      <form
        action={async (fd) => {
          const result = await createDosenManual(fd);
          if (result?.error) { setError(result.error); return; }
          setError(null);
          setOpen(false);
        }}
        className="space-y-3"
      >
        <div className="grid grid-cols-2 gap-3">
          <input name="nip" required placeholder="NIP/NIDN" className="input" />
          <input name="namaLengkap" required placeholder="Nama Lengkap" className="input" />
        </div>
        <input name="email" type="email" placeholder="Email (opsional, default NIP@polibali.ac.id)" className="input" />
        <p className="text-xs text-ink-soft">Kata sandi default = NIP.</p>
        {error && <p className="text-xs text-clay">{error}</p>}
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

type MahasiswaRowData = {
  id: string;
  nim: string;
  namaLengkap: string;
  angkatanId: string;
  angkatanTahun: number;
  semesterSaatIni: number;
  noHp: string | null;
  email: string;
  userId: string;
  isActive: boolean;
};

export function MahasiswaRow({
  m,
  angkatanOptions,
}: {
  m: MahasiswaRowData;
  angkatanOptions: { id: string; tahun: number }[];
}) {
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (editing) {
    return (
      <tr className="border-t border-line bg-bg">
        <td colSpan={5} className="px-4 py-3">
          <form
            action={async (fd) => {
              const result = await updateMahasiswa(m.id, fd);
              if (result?.error) { setError(result.error); return; }
              setError(null);
              setEditing(false);
            }}
            className="space-y-2"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-ink-soft">{m.nim}</span>
              <input name="namaLengkap" required defaultValue={m.namaLengkap} className="input flex-1 min-w-[160px]" />
              <select name="angkatanId" required defaultValue={m.angkatanId} className="input w-32">
                {angkatanOptions.map((a) => (
                  <option key={a.id} value={a.id}>{a.tahun}</option>
                ))}
              </select>
              <input
                name="semesterSaatIni"
                type="number"
                min={1}
                max={6}
                defaultValue={m.semesterSaatIni}
                className="input w-20"
                title="Semester saat ini"
              />
              <input name="noHp" defaultValue={m.noHp ?? ""} placeholder="No HP" className="input w-32" />
              <Button type="submit" size="sm">Simpan</Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => setEditing(false)}>Batal</Button>
            </div>
            {error && <p className="text-xs text-clay">{error}</p>}
          </form>
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-t border-line">
      <td className="px-4 py-2.5 font-mono text-xs text-ink-soft">{m.nim}</td>
      <td className="px-4 py-2.5 text-ink">{m.namaLengkap}</td>
      <td className="px-4 py-2.5 text-ink-soft">{m.angkatanTahun}</td>
      <td className="px-4 py-2.5 text-ink-soft">{m.email}</td>
      <td className="px-4 py-2.5">
        <div className="flex items-center gap-2">
          <ToggleActiveButton userId={m.userId} isActive={m.isActive} />
          <button onClick={() => setEditing(true)} className="rounded p-1 text-ink-soft hover:bg-line" aria-label="Ubah">
            <Pencil size={13} />
          </button>
          <button
            disabled={isPending}
            onClick={() => {
              if (
                !confirm(
                  `Hapus permanen ${m.namaLengkap} (${m.nim})? Seluruh riwayat akademik (nilai, submission, presensi, dll) akan ikut terhapus dan tidak bisa dikembalikan.\n\nUntuk mahasiswa yang sekadar tidak aktif tapi riwayatnya masih ingin disimpan, gunakan tombol status Aktif/Nonaktif, bukan Hapus.`
                )
              )
                return;
              setError(null);
              startTransition(async () => {
                const result = await deleteMahasiswa(m.id);
                if (result?.error) setError(result.error);
              });
            }}
            className="rounded p-1 text-ink-soft hover:bg-clay/10 hover:text-clay"
            aria-label="Hapus"
          >
            <Trash2 size={13} />
          </button>
        </div>
        {error && <p className="mt-1 text-xs text-clay">{error}</p>}
      </td>
    </tr>
  );
}

type DosenRowData = {
  id: string;
  nip: string;
  namaLengkap: string;
  noHp: string | null;
  email: string;
  userId: string;
  isActive: boolean;
};

export function DosenRow({ d }: { d: DosenRowData }) {
  const [editing, setEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (editing) {
    return (
      <tr className="border-t border-line bg-bg">
        <td colSpan={4} className="px-4 py-3">
          <form
            action={async (fd) => {
              const result = await updateDosen(d.id, fd);
              if (result?.error) { setError(result.error); return; }
              setError(null);
              setEditing(false);
            }}
            className="space-y-2"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-ink-soft">{d.nip}</span>
              <input name="namaLengkap" required defaultValue={d.namaLengkap} className="input flex-1 min-w-[160px]" />
              <input name="noHp" defaultValue={d.noHp ?? ""} placeholder="No HP" className="input w-32" />
              <Button type="submit" size="sm">Simpan</Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => setEditing(false)}>Batal</Button>
            </div>
            {error && <p className="text-xs text-clay">{error}</p>}
          </form>
        </td>
      </tr>
    );
  }

  return (
    <tr className="border-t border-line">
      <td className="px-4 py-2.5 font-mono text-xs text-ink-soft">{d.nip}</td>
      <td className="px-4 py-2.5 text-ink">{d.namaLengkap}</td>
      <td className="px-4 py-2.5 text-ink-soft">{d.email}</td>
      <td className="px-4 py-2.5">
        <div className="flex items-center gap-2">
          <ToggleActiveButton userId={d.userId} isActive={d.isActive} />
          <button onClick={() => setEditing(true)} className="rounded p-1 text-ink-soft hover:bg-line" aria-label="Ubah">
            <Pencil size={13} />
          </button>
          <button
            disabled={isPending}
            onClick={() => {
              if (!confirm(`Hapus permanen dosen ${d.namaLengkap} (${d.nip})?`)) return;
              setError(null);
              startTransition(async () => {
                const result = await deleteDosen(d.id);
                if (result?.error) setError(result.error);
              });
            }}
            className="rounded p-1 text-ink-soft hover:bg-clay/10 hover:text-clay"
            aria-label="Hapus"
          >
            <Trash2 size={13} />
          </button>
        </div>
        {error && <p className="mt-1 text-xs text-clay">{error}</p>}
      </td>
    </tr>
  );
}

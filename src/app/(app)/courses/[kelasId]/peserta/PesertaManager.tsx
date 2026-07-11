"use client";

import { useState, useTransition } from "react";
import { UserPlus, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { enrollMahasiswa, unenrollMahasiswa } from "./actions";

type Mahasiswa = { id: string; nim: string; namaLengkap: string; angkatan: string };

export function PesertaManager({
  kelasId,
  enrolled,
  available,
}: {
  kelasId: string;
  enrolled: Mahasiswa[];
  available: Mahasiswa[];
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setShowAdd((s) => !s)}>
          <UserPlus size={13} /> Tambah Peserta
        </Button>
      </div>

      {showAdd && (
        <Card className="p-4">
          <form
            action={async (fd) => {
              await enrollMahasiswa(kelasId, fd);
              setShowAdd(false);
            }}
            className="space-y-3"
          >
            <div className="max-h-64 space-y-1 overflow-y-auto rounded-md border border-line p-2">
              {available.map((m) => (
                <label key={m.id} className="flex items-center gap-2 rounded px-2 py-1 text-sm hover:bg-bg">
                  <input type="checkbox" name="mahasiswaIds" value={m.id} className="h-3.5 w-3.5" />
                  <span className="font-mono text-xs text-ink-soft">{m.nim}</span>
                  <span className="text-ink">{m.namaLengkap}</span>
                  <span className="text-xs text-ink-soft">({m.angkatan})</span>
                </label>
              ))}
              {available.length === 0 && (
                <p className="px-2 py-1 text-xs text-ink-soft">Semua mahasiswa sudah terdaftar.</p>
              )}
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm">Tambahkan</Button>
              <Button type="button" variant="secondary" size="sm" onClick={() => setShowAdd(false)}>
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-bg">
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">NIM</th>
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Nama</th>
              <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Angkatan</th>
              <th className="px-4 py-2.5"></th>
            </tr>
          </thead>
          <tbody>
            {enrolled.map((m) => (
              <tr key={m.id} className="border-t border-line">
                <td className="px-4 py-2.5 font-mono text-xs text-ink-soft">{m.nim}</td>
                <td className="px-4 py-2.5 text-ink">{m.namaLengkap}</td>
                <td className="px-4 py-2.5 text-ink-soft">{m.angkatan}</td>
                <td className="px-4 py-2.5 text-right">
                  <button
                    disabled={isPending}
                    onClick={() => startTransition(() => unenrollMahasiswa(kelasId, m.id))}
                    className="rounded p-1 text-ink-soft hover:bg-clay/10 hover:text-clay"
                    aria-label="Keluarkan"
                  >
                    <X size={14} />
                  </button>
                </td>
              </tr>
            ))}
            {enrolled.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-ink-soft">
                  Belum ada peserta.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

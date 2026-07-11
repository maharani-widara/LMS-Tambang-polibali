"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { savePresensi } from "../actions";

type Mahasiswa = { id: string; nim: string; namaLengkap: string };
type StatusPresensi = "HADIR" | "IZIN" | "SAKIT" | "ALPA";

const STATUS_OPTIONS: { value: StatusPresensi; label: string }[] = [
  { value: "HADIR", label: "Hadir" },
  { value: "IZIN", label: "Izin" },
  { value: "SAKIT", label: "Sakit" },
  { value: "ALPA", label: "Alpa" },
];

export function PresensiForm({
  kelasId,
  pertemuanId,
  mahasiswaList,
  existing,
}: {
  kelasId: string;
  pertemuanId: string;
  mahasiswaList: Mahasiswa[];
  existing: Record<string, StatusPresensi>;
}) {
  const [statuses, setStatuses] = useState<Record<string, StatusPresensi>>(
    Object.fromEntries(mahasiswaList.map((m) => [m.id, existing[m.id] ?? "HADIR"]))
  );

  return (
    <form action={savePresensi.bind(null, kelasId, pertemuanId)} className="space-y-3">
      <button
        type="button"
        onClick={() =>
          setStatuses(Object.fromEntries(mahasiswaList.map((m) => [m.id, "HADIR" as StatusPresensi])))
        }
        className="text-xs font-medium text-amber hover:underline"
      >
        Tandai semua hadir
      </button>

      <div className="divide-y divide-line rounded-md border border-line">
        {mahasiswaList.map((m) => (
          <div key={m.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
            <div>
              <p className="text-sm text-ink">{m.namaLengkap}</p>
              <p className="font-mono text-xs text-ink-soft">{m.nim}</p>
            </div>
            <div className="flex gap-1">
              {STATUS_OPTIONS.map((opt) => {
                const active = statuses[m.id] === opt.value;
                return (
                  <label key={opt.value}>
                    <input
                      type="radio"
                      name={`status_${m.id}`}
                      value={opt.value}
                      checked={active}
                      onChange={() => setStatuses((s) => ({ ...s, [m.id]: opt.value }))}
                      className="sr-only"
                    />
                    <span
                      className={`cursor-pointer rounded px-2.5 py-1 text-xs font-medium ${
                        active ? "bg-amber text-white" : "bg-bg text-ink-soft"
                      }`}
                    >
                      {opt.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <Button type="submit">Simpan Presensi</Button>
    </form>
  );
}

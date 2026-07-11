"use client";

import { Button } from "@/components/ui/Button";
import { assignDosenTA, assignDosenPKL } from "./actions";

type Dosen = { id: string; namaLengkap: string };

export function AssignDosenForm({
  tipe,
  id,
  dosenOptions,
}: {
  tipe: "TA" | "PKL";
  id: string;
  dosenOptions: Dosen[];
}) {
  const action = tipe === "TA" ? assignDosenTA.bind(null, id) : assignDosenPKL.bind(null, id);
  return (
    <form action={action} className="flex items-center gap-1.5">
      <select name="dosenPembimbingId" required className="input py-1 text-xs" defaultValue="">
        <option value="">Tetapkan pembimbing...</option>
        {dosenOptions.map((d) => (
          <option key={d.id} value={d.id}>{d.namaLengkap}</option>
        ))}
      </select>
      {tipe === "PKL" && <input name="pembimbingLapangan" placeholder="Pembimbing lapangan" className="input py-1 text-xs" />}
      <Button type="submit" size="sm" variant="secondary">Tetapkan</Button>
    </form>
  );
}

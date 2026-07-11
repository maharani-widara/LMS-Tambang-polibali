"use client";

import { useState } from "react";
import { CheckSquare } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { gradeSubmission } from "../actions";

type Rubrik = { id: string; nama: string; skorMaks: number };

export function GradeForm({
  kelasId,
  submissionId,
  rubrik,
  currentFeedback,
  currentNilai,
  currentSkor,
}: {
  kelasId: string;
  submissionId: string;
  rubrik: Rubrik[];
  currentFeedback: string | null;
  currentNilai: number | null;
  currentSkor: Record<string, number>;
}) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
        <CheckSquare size={13} /> {currentNilai != null ? "Ubah Nilai" : "Beri Nilai"}
      </Button>
    );
  }

  return (
    <form
      action={async (fd) => {
        await gradeSubmission(kelasId, submissionId, fd);
        setOpen(false);
      }}
      className="mt-3 space-y-3 rounded-md border border-line p-3"
    >
      {rubrik.length > 0 ? (
        <div className="space-y-2">
          {rubrik.map((r) => (
            <div key={r.id} className="flex items-center gap-2">
              <input type="hidden" name="rubrikKriteriaId" value={r.id} />
              <span className="flex-1 text-xs text-ink-soft">
                {r.nama} <span className="text-ink-soft/70">(maks {r.skorMaks})</span>
              </span>
              <input
                name="skor"
                type="number"
                min={0}
                max={r.skorMaks}
                defaultValue={currentSkor[r.id] ?? 0}
                className="input w-24"
              />
            </div>
          ))}
        </div>
      ) : (
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-ink-soft">Nilai Akhir (0-100)</span>
          <input
            name="nilaiAkhir"
            type="number"
            min={0}
            max={100}
            defaultValue={currentNilai ?? 0}
            className="input"
          />
        </label>
      )}
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-ink-soft">Umpan balik</span>
        <textarea name="feedback" rows={3} defaultValue={currentFeedback ?? ""} className="input" />
      </label>
      <div className="flex gap-2">
        <Button type="submit" size="sm">Simpan Nilai</Button>
        <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(false)}>
          Batal
        </Button>
      </div>
    </form>
  );
}

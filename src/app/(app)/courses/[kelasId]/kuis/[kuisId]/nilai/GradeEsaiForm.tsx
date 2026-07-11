"use client";

import { Button } from "@/components/ui/Button";
import { gradeEsai } from "../../actions";

export function GradeEsaiForm({
  kelasId,
  kuisId,
  jawabanId,
  maks,
  currentSkor,
}: {
  kelasId: string;
  kuisId: string;
  jawabanId: string;
  maks: number;
  currentSkor: number | null;
}) {
  return (
    <form action={gradeEsai.bind(null, kelasId, kuisId)} className="flex items-center gap-2">
      <input type="hidden" name="jawabanId" value={jawabanId} />
      <input
        name="skor"
        type="number"
        min={0}
        max={maks}
        defaultValue={currentSkor ?? 0}
        className="input w-24"
      />
      <span className="text-xs text-ink-soft">/ {maks}</span>
      <Button type="submit" size="sm" variant="secondary">Simpan</Button>
    </form>
  );
}

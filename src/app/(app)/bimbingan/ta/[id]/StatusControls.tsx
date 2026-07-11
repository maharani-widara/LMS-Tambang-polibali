"use client";

import { useTransition } from "react";
import { Badge } from "@/components/ui/Badge";
import { setStatusTA, setStatusPKL } from "../../actions";
import type { StatusBimbingan } from "@/generated/prisma/enums";

const OPTIONS: StatusBimbingan[] = ["DIAJUKAN", "DISETUJUI", "BERJALAN", "SELESAI", "DITOLAK"];
const TONE: Record<string, "amber" | "moss" | "clay" | "slate" | "line"> = {
  DIAJUKAN: "line",
  DISETUJUI: "amber",
  DITOLAK: "clay",
  BERJALAN: "amber",
  SELESAI: "moss",
};

export function StatusControls({
  tipe,
  id,
  currentStatus,
}: {
  tipe: "TA" | "PKL";
  id: string;
  currentStatus: StatusBimbingan;
}) {
  const [isPending, startTransition] = useTransition();
  const action = tipe === "TA" ? setStatusTA : setStatusPKL;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-xs text-ink-soft">Ubah status:</span>
      {OPTIONS.map((s) => (
        <button
          key={s}
          disabled={isPending || s === currentStatus}
          onClick={() => startTransition(() => action(id, s))}
          className="disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Badge tone={TONE[s]}>{s}</Badge>
        </button>
      ))}
    </div>
  );
}

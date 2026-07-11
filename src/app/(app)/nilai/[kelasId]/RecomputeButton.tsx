"use client";

import { useTransition } from "react";
import { Calculator } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { recomputeNilaiKelas } from "../actions";

export function RecomputeButton({ kelasId }: { kelasId: string }) {
  const [isPending, startTransition] = useTransition();
  return (
    <Button size="sm" disabled={isPending} onClick={() => startTransition(() => recomputeNilaiKelas(kelasId))}>
      <Calculator size={13} /> Hitung Ulang Nilai Akhir
    </Button>
  );
}

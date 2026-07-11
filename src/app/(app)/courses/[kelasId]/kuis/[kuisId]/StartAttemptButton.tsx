"use client";

import { useTransition } from "react";
import { PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { startAttempt } from "../actions";

export function StartAttemptButton({ kelasId, kuisId }: { kelasId: string; kuisId: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <Button
      size="sm"
      disabled={isPending}
      onClick={() => startTransition(() => startAttempt(kelasId, kuisId))}
    >
      <PlayCircle size={14} /> Mulai Kuis
    </Button>
  );
}

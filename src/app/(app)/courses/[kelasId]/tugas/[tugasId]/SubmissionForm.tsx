"use client";

import { Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { submitTugas } from "../actions";

export function SubmissionForm({ kelasId, tugasId }: { kelasId: string; tugasId: string }) {
  return (
    <form action={submitTugas.bind(null, kelasId, tugasId)} className="space-y-3">
      <input name="file" type="file" required className="input file:mr-3 file:rounded file:border-0 file:bg-line file:px-2 file:py-1 file:text-xs" />
      <textarea name="catatan" rows={2} placeholder="Catatan (opsional)" className="input" />
      <Button type="submit" size="sm">
        <Upload size={13} /> Kumpulkan Tugas
      </Button>
    </form>
  );
}

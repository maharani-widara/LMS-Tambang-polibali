"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { createThread } from "./actions";

export function NewThreadForm({ kelasId }: { kelasId: string }) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus size={13} /> Mulai Diskusi Baru
      </Button>
    );
  }

  return (
    <Card className="p-4">
      <form action={createThread.bind(null, kelasId)} className="space-y-3">
        <input name="judul" required placeholder="Judul topik diskusi" className="input" />
        <textarea name="isi" required rows={3} placeholder="Tulis pertanyaan atau topik diskusi..." className="input" />
        <div className="flex gap-2">
          <Button type="submit" size="sm">Terbitkan</Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(false)}>Batal</Button>
        </div>
      </form>
    </Card>
  );
}

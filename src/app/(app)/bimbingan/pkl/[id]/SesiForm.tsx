"use client";

import { PenTool } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { SignaturePad } from "@/components/ui/SignaturePad";
import { tambahSesiPKL } from "../../actions";

export function SesiForm({ bimbinganPklId }: { bimbinganPklId: string }) {
  return (
    <Card className="p-4">
      <h3 className="mb-3 text-sm font-semibold text-ink">Catat Sesi Bimbingan Baru</h3>
      <form action={tambahSesiPKL.bind(null, bimbinganPklId)} className="space-y-3">
        <textarea name="catatan" required rows={3} placeholder="Catatan monitoring / hasil diskusi" className="input" />
        <div>
          <p className="mb-1.5 flex items-center gap-1 text-xs font-medium text-ink-soft">
            <PenTool size={12} /> Tanda tangan dosen pembimbing
          </p>
          <SignaturePad name="ttdDosenData" />
        </div>
        <Button type="submit" size="sm">Simpan Sesi Bimbingan</Button>
      </form>
    </Card>
  );
}

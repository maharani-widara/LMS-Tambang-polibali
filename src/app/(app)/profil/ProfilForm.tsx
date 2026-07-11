"use client";

import { Save } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { updateProfilKontak } from "./actions";

export function ProfilForm({ currentNoHp }: { currentNoHp: string | null }) {
  return (
    <form action={updateProfilKontak} className="space-y-3 border-t border-line pt-4">
      <div className="grid grid-cols-2 gap-4">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-ink-soft">No. HP</span>
          <input name="noHp" defaultValue={currentNoHp ?? ""} placeholder="08xx-xxxx-xxxx" className="input" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-ink-soft">Foto Profil</span>
          <input
            name="foto"
            type="file"
            accept="image/*"
            className="input file:mr-3 file:rounded file:border-0 file:bg-line file:px-2 file:py-1 file:text-xs"
          />
        </label>
      </div>
      <Button type="submit" size="sm">
        <Save size={13} /> Simpan Perubahan
      </Button>
    </form>
  );
}

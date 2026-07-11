"use client";

import { useState, useTransition } from "react";
import { Download, Plus, Trash2, CheckCircle2, FileText, Video, Settings2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { formatDateTime } from "@/lib/utils";
import { addMateri, deleteMateri, markMateriDibaca, updatePertemuanMeta } from "./actions";

type MateriItem = {
  id: string;
  judul: string;
  fileUrl: string | null;
  fileName: string | null;
  wajibDibaca: boolean;
  dibaca: boolean;
};

export function MateriPertemuanCard({
  kelasId,
  pertemuanId,
  nomor,
  judul,
  materi,
  canEdit,
  isMahasiswa,
  tanggal,
  videoConfLink,
  videoConfLabel,
}: {
  kelasId: string;
  pertemuanId: string;
  nomor: number;
  judul: string;
  materi: MateriItem[];
  canEdit: boolean;
  isMahasiswa: boolean;
  tanggal: string | null;
  videoConfLink: string | null;
  videoConfLabel: string | null;
}) {
  const [showForm, setShowForm] = useState(false);
  const [showMeta, setShowMeta] = useState(false);
  const [isPending, startTransition] = useTransition();

  const hasContent = materi.length > 0;

  return (
    <Card className="p-3.5">
      <div className="flex items-start gap-4">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs"
          style={{
            backgroundColor: hasContent ? "var(--color-moss)" : "var(--color-line)",
            color: hasContent ? "#fff" : "var(--color-ink-soft)",
          }}
        >
          {nomor}
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ink">{judul}</p>
              {tanggal && <p className="text-xs text-ink-soft">{formatDateTime(tanggal)}</p>}
            </div>
            <div className="flex items-center gap-3">
              {canEdit && (
                <button
                  onClick={() => setShowMeta((s) => !s)}
                  className="flex items-center gap-1 text-xs font-medium text-ink-soft hover:text-ink"
                >
                  <Settings2 size={13} /> Jadwal
                </button>
              )}
              {canEdit && (
                <button
                  onClick={() => setShowForm((s) => !s)}
                  className="flex items-center gap-1 text-xs font-medium text-amber hover:underline"
                >
                  <Plus size={13} /> Tambah materi
                </button>
              )}
            </div>
          </div>

          {videoConfLink && (
            <a
              href={videoConfLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex w-fit items-center gap-1.5 rounded-md bg-moss/10 px-2.5 py-1.5 text-xs font-medium text-moss hover:bg-moss/15"
            >
              <Video size={13} /> Gabung {videoConfLabel || "Video Conference"}
            </a>
          )}

          {showMeta && canEdit && (
            <form
              action={async (formData) => {
                await updatePertemuanMeta(kelasId, pertemuanId, formData);
                setShowMeta(false);
              }}
              className="mt-3 space-y-2 rounded-md border border-line p-3"
            >
              <label className="block">
                <span className="mb-1 block text-xs text-ink-soft">Tanggal & Waktu</span>
                <input
                  name="tanggal"
                  type="datetime-local"
                  defaultValue={tanggal ? tanggal.slice(0, 16) : ""}
                  className="input"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="block">
                  <span className="mb-1 block text-xs text-ink-soft">Tautan Video Conference</span>
                  <input name="videoConfLink" defaultValue={videoConfLink ?? ""} placeholder="https://zoom.us/..." className="input" />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs text-ink-soft">Label</span>
                  <input name="videoConfLabel" defaultValue={videoConfLabel ?? ""} placeholder="Zoom / Google Meet" className="input" />
                </label>
              </div>
              <div className="flex gap-2">
                <Button type="submit" size="sm">Simpan</Button>
                <Button type="button" variant="secondary" size="sm" onClick={() => setShowMeta(false)}>Batal</Button>
              </div>
            </form>
          )}

          {materi.length === 0 && !showForm && (
            <p className="mt-2 text-xs text-ink-soft">Belum ada materi.</p>
          )}

          <div className="mt-2 space-y-1.5">
            {materi.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-2 rounded-md bg-bg px-3 py-2"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <FileText size={14} className="shrink-0 text-ink-soft" />
                  <span className="truncate text-xs text-ink">{m.judul}</span>
                  {m.wajibDibaca && (
                    <span className="shrink-0 rounded bg-amber-soft px-1.5 py-0.5 text-[10px] text-amber">
                      wajib
                    </span>
                  )}
                  {isMahasiswa && m.dibaca && (
                    <CheckCircle2 size={13} className="shrink-0 text-moss" />
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {m.fileUrl && (
                    <a
                      href={m.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (isMahasiswa) startTransition(() => markMateriDibaca(kelasId, m.id));
                      }}
                      className="flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-ink hover:bg-line/60"
                    >
                      <Download size={12} /> Buka
                    </a>
                  )}
                  {isMahasiswa && !m.fileUrl && !m.dibaca && (
                    <button
                      disabled={isPending}
                      onClick={() => startTransition(() => markMateriDibaca(kelasId, m.id))}
                      className="rounded px-2 py-1 text-xs font-medium text-amber hover:bg-amber-soft"
                    >
                      Tandai dibaca
                    </button>
                  )}
                  {canEdit && (
                    <button
                      onClick={() => startTransition(() => deleteMateri(kelasId, m.id))}
                      className="rounded p-1 text-ink-soft hover:bg-clay/10 hover:text-clay"
                      aria-label="Hapus materi"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {showForm && (
            <form
              action={async (formData) => {
                await addMateri(kelasId, formData);
                setShowForm(false);
              }}
              className="mt-3 space-y-2 rounded-md border border-line p-3"
            >
              <input type="hidden" name="pertemuanId" value={pertemuanId} />
              <input
                name="judul"
                required
                placeholder="Judul materi"
                className="input"
              />
              <input name="file" type="file" className="input file:mr-3 file:rounded file:border-0 file:bg-line file:px-2 file:py-1 file:text-xs" />
              <label className="flex items-center gap-2 text-xs text-ink-soft">
                <input type="checkbox" name="wajibDibaca" className="h-3.5 w-3.5" />
                Tandai wajib dibaca
              </label>
              <div className="flex gap-2">
                <Button type="submit" size="sm">
                  Simpan
                </Button>
                <Button type="button" variant="secondary" size="sm" onClick={() => setShowForm(false)}>
                  Batal
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </Card>
  );
}

"use client";

import { useState } from "react";
import { Download, Upload, CheckCircle2, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { parseImportFile, commitImport } from "./actions";
import type { ImportType, ParsedRow } from "@/lib/import";
import { IMPORT_COLUMNS } from "@/lib/import";

const LABELS: Record<ImportType, string> = {
  mahasiswa: "Mahasiswa",
  dosen: "Dosen",
  matakuliah: "Mata Kuliah",
  cpl: "CPL Prodi",
};

export function ImportPanel({ type }: { type: ImportType }) {
  const [rows, setRows] = useState<ParsedRow[] | null>(null);
  const [isPending, setPending] = useState(false);
  const [result, setResult] = useState<number | null>(null);

  const validRows = rows?.filter((r) => r.errors.length === 0) ?? [];
  const errorRows = rows?.filter((r) => r.errors.length > 0) ?? [];

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-base font-semibold text-ink">{LABELS[type]}</h3>
        <a
          href={`/api/admin/import/template?type=${type}`}
          className="flex items-center gap-1 text-xs font-medium text-amber hover:underline"
        >
          <Download size={12} /> Unduh Template
        </a>
      </div>

      {!rows && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fd = new FormData(form);
            setPending(true);
            try {
              const parsed = await parseImportFile(type, fd);
              setRows(parsed);
            } finally {
              setPending(false);
            }
          }}
          className="space-y-3"
        >
          <input
            name="file"
            type="file"
            accept=".xlsx,.xls,.csv"
            required
            className="input file:mr-3 file:rounded file:border-0 file:bg-line file:px-2 file:py-1 file:text-xs"
          />
          <p className="text-xs text-ink-soft">Kolom: {IMPORT_COLUMNS[type].join(", ")}</p>
          <Button type="submit" size="sm" disabled={isPending}>
            <Upload size={13} /> {isPending ? "Memproses..." : "Unggah & Pratinjau"}
          </Button>
        </form>
      )}

      {rows && result == null && (
        <div className="space-y-3">
          <div className="flex items-center gap-3 text-xs">
            <span className="flex items-center gap-1 text-moss">
              <CheckCircle2 size={13} /> {validRows.length} baris valid
            </span>
            {errorRows.length > 0 && (
              <span className="flex items-center gap-1 text-clay">
                <AlertTriangle size={13} /> {errorRows.length} baris bermasalah
              </span>
            )}
          </div>

          <div className="max-h-80 overflow-auto rounded-md border border-line">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-bg">
                  <th className="px-2 py-1.5 text-left text-ink-soft">Baris</th>
                  {IMPORT_COLUMNS[type].map((c) => (
                    <th key={c} className="px-2 py-1.5 text-left text-ink-soft">{c}</th>
                  ))}
                  <th className="px-2 py-1.5 text-left text-ink-soft">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.rowNum} className={`border-t border-line ${r.errors.length > 0 ? "bg-clay/5" : ""}`}>
                    <td className="px-2 py-1.5 text-ink-soft">{r.rowNum}</td>
                    {IMPORT_COLUMNS[type].map((c) => (
                      <td key={c} className="px-2 py-1.5 text-ink">{r.data[c]}</td>
                    ))}
                    <td className="px-2 py-1.5">
                      {r.errors.length > 0 ? (
                        <span className="text-clay">{r.errors.join("; ")}</span>
                      ) : (
                        <span className="text-moss">OK</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex gap-2">
            <Button
              size="sm"
              disabled={isPending || validRows.length === 0}
              onClick={async () => {
                setPending(true);
                try {
                  const res = await commitImport(type, validRows.map((r) => r.data));
                  setResult(res.success);
                } finally {
                  setPending(false);
                }
              }}
            >
              Simpan {validRows.length} Baris Valid
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setRows(null)}>
              Unggah Ulang
            </Button>
          </div>
        </div>
      )}

      {result != null && (
        <div className="space-y-3">
          <Badge tone="moss">{result} data berhasil disimpan</Badge>
          <div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setRows(null);
                setResult(null);
              }}
            >
              Import Lagi
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}

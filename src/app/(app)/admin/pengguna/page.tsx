import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  AngkatanForm,
  MahasiswaManualForm,
  DosenManualForm,
  ToggleActiveButton,
} from "./PenggunaForms";

export default async function PenggunaPage({
  searchParams,
}: {
  searchParams: Promise<{ angkatan?: string }>;
}) {
  await requireRole(["ADMIN"]);
  const { angkatan } = await searchParams;

  const [angkatanList, mahasiswaList, dosenList] = await Promise.all([
    prisma.angkatan.findMany({ orderBy: { tahun: "desc" }, include: { _count: { select: { mahasiswa: true } } } }),
    prisma.mahasiswa.findMany({
      where: angkatan ? { angkatan: { tahun: Number(angkatan) } } : undefined,
      include: { angkatan: true, user: true },
      orderBy: { namaLengkap: "asc" },
    }),
    prisma.dosen.findMany({ include: { user: true }, orderBy: { namaLengkap: "asc" } }),
  ]);

  return (
    <div className="space-y-8">
      <PageHeader title="Pengguna & Angkatan" subtitle="Kelola akun dosen, mahasiswa, dan angkatan." />

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink-soft">ANGKATAN</h2>
          <AngkatanForm />
        </div>
        <div className="flex flex-wrap gap-2">
          {angkatanList.map((a) => (
            <a key={a.id} href={`/admin/pengguna?angkatan=${a.tahun}`}>
              <Badge tone={angkatan === String(a.tahun) ? "slate" : "amber"}>
                {a.tahun} ({a._count.mahasiswa})
              </Badge>
            </a>
          ))}
          {angkatan && (
            <a href="/admin/pengguna" className="text-xs text-ink-soft underline">
              Reset filter
            </a>
          )}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink-soft">MAHASISWA ({mahasiswaList.length})</h2>
          <MahasiswaManualForm angkatanOptions={angkatanList.map((a) => ({ id: a.id, tahun: a.tahun }))} />
        </div>
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-bg">
                <th className="px-4 py-2.5 text-left font-medium text-ink-soft">NIM</th>
                <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Nama</th>
                <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Angkatan</th>
                <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Email</th>
                <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Status</th>
              </tr>
            </thead>
            <tbody>
              {mahasiswaList.map((m) => (
                <tr key={m.id} className="border-t border-line">
                  <td className="px-4 py-2.5 font-mono text-xs text-ink-soft">{m.nim}</td>
                  <td className="px-4 py-2.5 text-ink">{m.namaLengkap}</td>
                  <td className="px-4 py-2.5 text-ink-soft">{m.angkatan.tahun}</td>
                  <td className="px-4 py-2.5 text-ink-soft">{m.user.email}</td>
                  <td className="px-4 py-2.5">
                    <ToggleActiveButton userId={m.user.id} isActive={m.user.isActive} />
                  </td>
                </tr>
              ))}
              {mahasiswaList.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-ink-soft">Belum ada data.</td>
                </tr>
              )}
            </tbody>
          </table>
        </Card>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-ink-soft">DOSEN ({dosenList.length})</h2>
          <DosenManualForm />
        </div>
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-bg">
                <th className="px-4 py-2.5 text-left font-medium text-ink-soft">NIP</th>
                <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Nama</th>
                <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Email</th>
                <th className="px-4 py-2.5 text-left font-medium text-ink-soft">Status</th>
              </tr>
            </thead>
            <tbody>
              {dosenList.map((d) => (
                <tr key={d.id} className="border-t border-line">
                  <td className="px-4 py-2.5 font-mono text-xs text-ink-soft">{d.nip}</td>
                  <td className="px-4 py-2.5 text-ink">{d.namaLengkap}</td>
                  <td className="px-4 py-2.5 text-ink-soft">{d.user.email}</td>
                  <td className="px-4 py-2.5">
                    <ToggleActiveButton userId={d.user.id} isActive={d.user.isActive} />
                  </td>
                </tr>
              ))}
              {dosenList.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-ink-soft">Belum ada data.</td>
                </tr>
              )}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}

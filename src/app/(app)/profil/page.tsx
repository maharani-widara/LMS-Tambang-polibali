import Image from "next/image";
import { UserCircle } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProfilForm } from "./ProfilForm";

export default async function ProfilPage() {
  const session = await requireSession();

  if (session.user.role === "MAHASISWA") {
    const mahasiswa = await prisma.mahasiswa.findUnique({
      where: { userId: session.user.id },
      include: {
        angkatan: true,
        dosenPA: true,
        user: true,
        enrollments: { include: { kelas: { include: { mataKuliah: true } } } },
      },
    });
    if (!mahasiswa) return null;

    return (
      <div className="space-y-6">
        <PageHeader title="Profil Saya" />
        <Card className="flex flex-col gap-6 p-6 sm:flex-row">
          <Avatar url={mahasiswa.fotoUrl} />
          <div className="flex-1 space-y-4">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">{mahasiswa.namaLengkap}</h2>
              <p className="font-mono text-sm text-ink-soft">{mahasiswa.nim}</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <InfoField label="Angkatan" value={String(mahasiswa.angkatan.tahun)} />
              <InfoField label="Semester Berjalan" value={String(mahasiswa.semesterSaatIni)} />
              <InfoField label="Email" value={mahasiswa.user.email} />
              <InfoField label="Dosen Pembimbing Akademik" value={mahasiswa.dosenPA?.namaLengkap ?? "-"} />
            </div>
            <ProfilForm currentNoHp={mahasiswa.noHp} />
          </div>
        </Card>

        <div>
          <h2 className="mb-3 text-sm font-semibold text-ink-soft">MATA KULIAH DIAMBIL</h2>
          <div className="flex flex-wrap gap-2">
            {mahasiswa.enrollments.map((e) => (
              <Badge key={e.id} tone="amber">
                {e.kelas.mataKuliah.kode} — {e.kelas.mataKuliah.nama}
              </Badge>
            ))}
            {mahasiswa.enrollments.length === 0 && <p className="text-sm text-ink-soft">Belum ada mata kuliah.</p>}
          </div>
        </div>
      </div>
    );
  }

  const dosen = await prisma.dosen.findUnique({
    where: { userId: session.user.id },
    include: { user: true, kelasDiampu: { include: { mataKuliah: true } } },
  });
  if (!dosen) return null;

  return (
    <div className="space-y-6">
      <PageHeader title="Profil Saya" />
      <Card className="flex flex-col gap-6 p-6 sm:flex-row">
        <Avatar url={dosen.fotoUrl} />
        <div className="flex-1 space-y-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">{dosen.namaLengkap}</h2>
            <p className="font-mono text-sm text-ink-soft">{dosen.nip}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <InfoField label="Email" value={dosen.user.email} />
            <InfoField label="Jumlah Kelas Diampu" value={String(dosen.kelasDiampu.length)} />
          </div>
          <ProfilForm currentNoHp={dosen.noHp} />
        </div>
      </Card>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-ink-soft">MATA KULIAH DIAMPU</h2>
        <div className="flex flex-wrap gap-2">
          {dosen.kelasDiampu.map((k) => (
            <Badge key={k.id} tone="amber">
              {k.mataKuliah.kode} — {k.mataKuliah.nama}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}

function Avatar({ url }: { url: string | null }) {
  if (url) {
    return (
      <Image
        src={url}
        alt="Foto profil"
        width={96}
        height={96}
        className="h-24 w-24 shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-bg text-ink-soft">
      <UserCircle size={48} />
    </div>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-ink-soft">{label}</p>
      <p className="text-ink">{value}</p>
    </div>
  );
}

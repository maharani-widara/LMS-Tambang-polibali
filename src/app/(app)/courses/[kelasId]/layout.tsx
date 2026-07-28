import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getKelasContext } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/Badge";
import { CourseTabs } from "./CourseTabs";
import { KelasAdminActions } from "./KelasAdminActions";

export default async function CourseDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ kelasId: string }>;
}) {
  const { kelasId } = await params;
  const { session, kelas, canEdit } = await getKelasContext(kelasId);
  const isAdmin = session.user.role === "ADMIN";
  const dosenOptions = isAdmin
    ? await prisma.dosen.findMany({ orderBy: { namaLengkap: "asc" }, select: { id: true, namaLengkap: true, nip: true } })
    : [];

  return (
    <div>
      <Link href="/courses" className="mb-4 flex items-center gap-1.5 text-sm text-ink-soft hover:text-ink">
        <ArrowLeft size={15} /> Kembali ke daftar mata kuliah
      </Link>
      <div className="mb-1 flex items-center gap-2">
        <Badge tone="amber">{kelas.mataKuliah.kode}</Badge>
        <span className="text-xs text-ink-soft">
          {kelas.tahunAjaran} · Semester {kelas.semesterEnum}
        </span>
      </div>
      <h1 className="font-display mb-4 text-2xl font-semibold text-ink">{kelas.mataKuliah.nama}</h1>

      <KelasAdminActions
        kelasId={kelasId}
        isAdmin={isAdmin}
        canEdit={canEdit}
        tahunAjaran={kelas.tahunAjaran}
        semesterEnum={kelas.semesterEnum}
        kapasitas={kelas.kapasitas}
        dosenId={kelas.dosenId}
        dosenOptions={dosenOptions}
        namaMataKuliah={kelas.mataKuliah.nama}
        kodeMataKuliah={kelas.mataKuliah.kode}
      />

      <CourseTabs kelasId={kelasId} canEdit={canEdit} />

      <div className="mt-5">{children}</div>
    </div>
  );
}

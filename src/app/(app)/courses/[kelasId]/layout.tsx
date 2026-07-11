import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getKelasContext } from "@/lib/access";
import { Badge } from "@/components/ui/Badge";
import { CourseTabs } from "./CourseTabs";

export default async function CourseDetailLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ kelasId: string }>;
}) {
  const { kelasId } = await params;
  const { kelas, canEdit } = await getKelasContext(kelasId);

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

      <CourseTabs kelasId={kelasId} canEdit={canEdit} />

      <div className="mt-5">{children}</div>
    </div>
  );
}

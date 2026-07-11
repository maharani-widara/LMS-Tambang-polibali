import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { kelasProgressForDosen, kelasProgressForMahasiswa } from "@/lib/progress";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { CourseCard } from "@/components/courses/CourseCard";

export default async function CoursesPage() {
  const session = await requireSession();
  const role = session.user.role;

  let courses: {
    kelasId: string;
    kode: string;
    nama: string;
    semester: number;
    sks: number;
    meta?: string;
    progress: number;
  }[] = [];

  if (role === "MAHASISWA") {
    const mahasiswa = await prisma.mahasiswa.findUnique({
      where: { userId: session.user.id },
      include: { enrollments: { include: { kelas: { include: { mataKuliah: true, dosen: true } } } } },
    });
    courses = await Promise.all(
      (mahasiswa?.enrollments ?? []).map(async (e) => ({
        kelasId: e.kelas.id,
        kode: e.kelas.mataKuliah.kode,
        nama: e.kelas.mataKuliah.nama,
        semester: e.kelas.mataKuliah.semester,
        sks: e.kelas.mataKuliah.sks,
        meta: e.kelas.dosen.namaLengkap,
        progress: mahasiswa ? await kelasProgressForMahasiswa(e.kelas.id, mahasiswa.id) : 0,
      }))
    );
  } else if (role === "DOSEN") {
    const dosen = await prisma.dosen.findUnique({
      where: { userId: session.user.id },
      include: { kelasDiampu: { include: { mataKuliah: true, _count: { select: { enrollments: true } } } } },
    });
    courses = await Promise.all(
      (dosen?.kelasDiampu ?? []).map(async (k) => ({
        kelasId: k.id,
        kode: k.mataKuliah.kode,
        nama: k.mataKuliah.nama,
        semester: k.mataKuliah.semester,
        sks: k.mataKuliah.sks,
        meta: `${k._count.enrollments} mahasiswa`,
        progress: await kelasProgressForDosen(k.id),
      }))
    );
  } else {
    const kelasList = await prisma.kelas.findMany({
      include: { mataKuliah: true, dosen: true, _count: { select: { enrollments: true } } },
      orderBy: { createdAt: "desc" },
    });
    courses = await Promise.all(
      kelasList.map(async (k) => ({
        kelasId: k.id,
        kode: k.mataKuliah.kode,
        nama: k.mataKuliah.nama,
        semester: k.mataKuliah.semester,
        sks: k.mataKuliah.sks,
        meta: `${k.dosen.namaLengkap} · ${k._count.enrollments} mahasiswa`,
        progress: await kelasProgressForDosen(k.id),
      }))
    );
  }

  const canCreate = role === "ADMIN" || role === "DOSEN";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mata Kuliah"
        subtitle={role === "MAHASISWA" ? "Mata kuliah yang Anda ambil semester ini" : "Kelas yang berjalan"}
        action={
          canCreate ? (
            <Link href="/courses/new">
              <Button size="sm">
                <Plus size={14} /> Buat Kelas
              </Button>
            </Link>
          ) : undefined
        }
      />
      <div className="grid grid-cols-1 gap-3">
        {courses.map((c) => (
          <CourseCard key={c.kelasId} {...c} />
        ))}
        {courses.length === 0 && (
          <Card className="p-6 text-center text-sm text-ink-soft">Belum ada mata kuliah.</Card>
        )}
      </div>
    </div>
  );
}

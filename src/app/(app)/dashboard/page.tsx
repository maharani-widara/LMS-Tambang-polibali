import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { kelasProgressForDosen, kelasProgressForMahasiswa } from "@/lib/progress";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { CourseCard } from "@/components/courses/CourseCard";

export default async function DashboardPage() {
  const session = await requireSession();
  const role = session.user.role;

  if (role === "MAHASISWA") {
    const mahasiswa = await prisma.mahasiswa.findUnique({
      where: { userId: session.user.id },
      include: {
        enrollments: {
          include: { kelas: { include: { mataKuliah: true, dosen: true } } },
        },
      },
    });

    const courses = await Promise.all(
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

    return (
      <div className="space-y-6">
        <PageHeader
          title={`Selamat datang, ${mahasiswa?.namaLengkap.split(" ")[0] ?? ""}`}
          subtitle={`Semester ${mahasiswa?.semesterSaatIni ?? "-"} — ${courses.length} mata kuliah diambil`}
        />
        <div>
          <h2 className="mb-3 text-sm font-semibold text-ink-soft">MATA KULIAH SAYA</h2>
          <div className="grid grid-cols-1 gap-3">
            {courses.map((c) => (
              <CourseCard key={c.kelasId} {...c} />
            ))}
            {courses.length === 0 && (
              <Card className="p-6 text-center text-sm text-ink-soft">
                Belum ada mata kuliah yang diambil semester ini.
              </Card>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (role === "DOSEN") {
    const dosen = await prisma.dosen.findUnique({
      where: { userId: session.user.id },
      include: {
        kelasDiampu: {
          include: { mataKuliah: true, _count: { select: { enrollments: true } } },
        },
      },
    });

    const courses = await Promise.all(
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

    return (
      <div className="space-y-6">
        <PageHeader
          title={`Selamat datang, ${dosen?.namaLengkap ?? ""}`}
          subtitle={`${courses.length} mata kuliah aktif diampu`}
        />
        <div>
          <h2 className="mb-3 text-sm font-semibold text-ink-soft">MATA KULIAH SAYA</h2>
          <div className="grid grid-cols-1 gap-3">
            {courses.map((c) => (
              <CourseCard key={c.kelasId} {...c} />
            ))}
            {courses.length === 0 && (
              <Card className="p-6 text-center text-sm text-ink-soft">
                Belum ada mata kuliah yang diampu.
              </Card>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ADMIN / KAPRODI
  const [mahasiswaAktif, dosenCount, kelasList, angkatanList] = await Promise.all([
    prisma.mahasiswa.count({ where: { statusAktif: true } }),
    prisma.dosen.count(),
    prisma.kelas.findMany({
      include: { mataKuliah: true, dosen: true, _count: { select: { enrollments: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.angkatan.findMany({ orderBy: { tahun: "desc" } }),
  ]);

  const rasio = dosenCount > 0 ? mahasiswaAktif / dosenCount : 0;

  const courses = await Promise.all(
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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ringkasan Program Studi"
        subtitle={`D-III Teknik Pertambangan — Angkatan ${angkatanList.map((a) => a.tahun).join(", ") || "-"}`}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs uppercase tracking-wide text-ink-soft">Mahasiswa aktif</p>
          <p className="mt-1 font-mono text-3xl text-ink">{mahasiswaAktif}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs uppercase tracking-wide text-ink-soft">Mata kuliah berjalan</p>
          <p className="mt-1 font-mono text-3xl text-ink">{kelasList.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs uppercase tracking-wide text-ink-soft">Rasio Dosen:Mahasiswa</p>
          <p className={`mt-1 font-mono text-3xl ${rasio > 30 ? "text-clay" : "text-ink"}`}>
            1:{rasio ? rasio.toFixed(0) : "-"}
          </p>
          {rasio > 30 && <p className="mt-1 text-xs text-clay">Melebihi ambang 1:30</p>}
        </Card>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-ink-soft">SEMUA MATA KULIAH</h2>
        <div className="grid grid-cols-1 gap-3">
          {courses.map((c) => (
            <CourseCard key={c.kelasId} {...c} />
          ))}
          {courses.length === 0 && (
            <Card className="p-6 text-center text-sm text-ink-soft">Belum ada kelas dibuat.</Card>
          )}
        </div>
      </div>
    </div>
  );
}

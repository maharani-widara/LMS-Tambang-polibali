import { prisma } from "@/lib/prisma";

/** Persentase progres belajar mahasiswa pada satu kelas: materi dibaca, tugas dikumpulkan, kuis dikerjakan. */
export async function kelasProgressForMahasiswa(kelasId: string, mahasiswaId: string) {
  const [materiList, tugasList, kuisList] = await Promise.all([
    prisma.materi.findMany({
      where: { pertemuan: { kelasId } },
      include: { progress: { where: { mahasiswaId } } },
    }),
    prisma.tugas.findMany({
      where: { kelasId },
      include: {
        submissions: {
          where: { OR: [{ mahasiswaId }, { kelompok: { anggota: { some: { mahasiswaId } } } }] },
        },
      },
    }),
    prisma.kuis.findMany({
      where: { kelasId },
      include: { attempt: { where: { mahasiswaId, selesaiAt: { not: null } } } },
    }),
  ]);

  const total = materiList.length + tugasList.length + kuisList.length;
  if (total === 0) return 0;

  const done =
    materiList.filter((m) => m.progress.some((p) => p.dibaca)).length +
    tugasList.filter((t) => t.submissions.length > 0).length +
    kuisList.filter((k) => k.attempt.length > 0).length;

  return Math.round((done / total) * 100);
}

/** Persentase kelengkapan konten kelas yang disiapkan dosen: materi/tugas/kuis/presensi per pertemuan. */
export async function kelasProgressForDosen(kelasId: string) {
  const pertemuan = await prisma.pertemuan.findMany({
    where: { kelasId },
    include: {
      _count: { select: { materi: true, tugas: true, kuis: true, presensi: true } },
    },
  });

  if (pertemuan.length === 0) return 0;
  const totalSlots = pertemuan.length * 4;
  const filledSlots = pertemuan.reduce((acc, p) => {
    let filled = 0;
    if (p._count.materi > 0) filled++;
    if (p._count.tugas > 0) filled++;
    if (p._count.kuis > 0) filled++;
    if (p._count.presensi > 0) filled++;
    return acc + filled;
  }, 0);

  return Math.round((filledSlots / totalSlots) * 100);
}

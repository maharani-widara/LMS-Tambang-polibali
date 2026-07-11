import { prisma } from "@/lib/prisma";

export type NilaiRingkas = {
  avgTugas: number | null;
  avgKuis: number | null;
  nilaiAkhir: number | null;
};

/** Rata-rata nilai tugas & kuis mahasiswa pada satu kelas. Nilai akhir = rata-rata keduanya (bobot sama). */
export async function hitungNilaiMahasiswa(kelasId: string, mahasiswaId: string): Promise<NilaiRingkas> {
  const [submissions, attempts] = await Promise.all([
    prisma.tugasSubmission.findMany({
      where: {
        tugas: { kelasId },
        OR: [{ mahasiswaId }, { kelompok: { anggota: { some: { mahasiswaId } } } }],
        nilaiAkhir: { not: null },
      },
    }),
    prisma.kuisAttempt.findMany({
      where: { kuis: { kelasId }, mahasiswaId, skor: { not: null } },
    }),
  ]);

  const bestKuisPerKuis = new Map<string, number>();
  for (const a of attempts) {
    const current = bestKuisPerKuis.get(a.kuisId) ?? -1;
    if ((a.skor ?? 0) > current) bestKuisPerKuis.set(a.kuisId, a.skor ?? 0);
  }

  const avgTugas =
    submissions.length > 0
      ? submissions.reduce((acc, s) => acc + (s.nilaiAkhir ?? 0), 0) / submissions.length
      : null;

  const kuisScores = [...bestKuisPerKuis.values()];
  const avgKuis = kuisScores.length > 0 ? kuisScores.reduce((a, b) => a + b, 0) / kuisScores.length : null;

  const parts = [avgTugas, avgKuis].filter((v): v is number => v != null);
  const nilaiAkhir = parts.length > 0 ? Math.round((parts.reduce((a, b) => a + b, 0) / parts.length) * 100) / 100 : null;

  return {
    avgTugas: avgTugas != null ? Math.round(avgTugas * 100) / 100 : null,
    avgKuis: avgKuis != null ? Math.round(avgKuis * 100) / 100 : null,
    nilaiAkhir,
  };
}

export function huruf(nilai: number | null): string {
  if (nilai == null) return "-";
  if (nilai >= 85) return "A";
  if (nilai >= 80) return "A-";
  if (nilai >= 75) return "B+";
  if (nilai >= 70) return "B";
  if (nilai >= 65) return "B-";
  if (nilai >= 60) return "C+";
  if (nilai >= 55) return "C";
  if (nilai >= 40) return "D";
  return "E";
}

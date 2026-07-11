import { prisma } from "@/lib/prisma";

export type CpmkAchievement = { cpmkId: string; kode: string; deskripsi: string; persen: number | null };
export type CplAchievement = { cplId: string; kode: string; deskripsi: string; persen: number | null };

/** Capaian tiap CPMK pada satu kelas untuk seorang mahasiswa, berdasarkan tugas & soal yang dipetakan. */
export async function hitungCpmkMahasiswa(kelasId: string, mahasiswaId: string): Promise<CpmkAchievement[]> {
  const cpmkList = await prisma.cpmk.findMany({
    where: { kelasId },
    include: {
      tugasMap: { include: { tugas: { include: { submissions: true } } } },
      soalMap: { include: { soal: true } },
    },
  });

  const results: CpmkAchievement[] = [];

  for (const cpmk of cpmkList) {
    let weightedSum = 0;
    let totalWeight = 0;

    for (const tm of cpmk.tugasMap) {
      const own = tm.tugas.submissions.find((s) => s.mahasiswaId === mahasiswaId);
      if (own?.nilaiAkhir != null) {
        weightedSum += own.nilaiAkhir * tm.bobot;
        totalWeight += tm.bobot;
      }
    }

    for (const sm of cpmk.soalMap) {
      const jawaban = await prisma.kuisJawaban.findMany({
        where: { soalId: sm.soalId, attempt: { mahasiswaId }, skor: { not: null } },
        orderBy: { skor: "desc" },
        take: 1,
      });
      if (jawaban[0]?.skor != null && sm.soal.bobot > 0) {
        const persenSoal = (jawaban[0].skor / sm.soal.bobot) * 100;
        weightedSum += persenSoal * sm.bobot;
        totalWeight += sm.bobot;
      }
    }

    results.push({
      cpmkId: cpmk.id,
      kode: cpmk.kode,
      deskripsi: cpmk.deskripsi,
      persen: totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 100) / 100 : null,
    });
  }

  return results;
}

/** Rollup capaian CPL dari CPMK seorang mahasiswa pada satu kelas. */
export async function hitungCplMahasiswa(kelasId: string, mahasiswaId: string): Promise<CplAchievement[]> {
  const cpmkAchievements = await hitungCpmkMahasiswa(kelasId, mahasiswaId);
  const cpmkList = await prisma.cpmk.findMany({
    where: { kelasId },
    include: { cplMap: { include: { cpl: true } } },
  });

  const byCpl = new Map<string, { kode: string; deskripsi: string; weightedSum: number; totalWeight: number }>();

  for (const cpmk of cpmkList) {
    const achievement = cpmkAchievements.find((a) => a.cpmkId === cpmk.id);
    if (achievement?.persen == null) continue;

    for (const map of cpmk.cplMap) {
      const entry = byCpl.get(map.cplId) ?? {
        kode: map.cpl.kode,
        deskripsi: map.cpl.deskripsi,
        weightedSum: 0,
        totalWeight: 0,
      };
      entry.weightedSum += achievement.persen * map.bobot;
      entry.totalWeight += map.bobot;
      byCpl.set(map.cplId, entry);
    }
  }

  return [...byCpl.entries()].map(([cplId, v]) => ({
    cplId,
    kode: v.kode,
    deskripsi: v.deskripsi,
    persen: v.totalWeight > 0 ? Math.round((v.weightedSum / v.totalWeight) * 100) / 100 : null,
  }));
}

/** Rata-rata capaian tiap CPL lintas mahasiswa (opsional difilter per angkatan) untuk dashboard Kaprodi. */
export async function hitungCplAngkatan(angkatanId?: string): Promise<CplAchievement[]> {
  const mahasiswaList = await prisma.mahasiswa.findMany({
    where: angkatanId ? { angkatanId } : undefined,
    include: { enrollments: true },
  });

  const byCpl = new Map<string, { kode: string; deskripsi: string; values: number[] }>();

  for (const mhs of mahasiswaList) {
    for (const enrollment of mhs.enrollments) {
      const cplAchievements = await hitungCplMahasiswa(enrollment.kelasId, mhs.id);
      for (const a of cplAchievements) {
        if (a.persen == null) continue;
        const entry = byCpl.get(a.cplId) ?? { kode: a.kode, deskripsi: a.deskripsi, values: [] };
        entry.values.push(a.persen);
        byCpl.set(a.cplId, entry);
      }
    }
  }

  return [...byCpl.entries()]
    .map(([cplId, v]) => ({
      cplId,
      kode: v.kode,
      deskripsi: v.deskripsi,
      persen: v.values.length > 0 ? Math.round((v.values.reduce((a, b) => a + b, 0) / v.values.length) * 100) / 100 : null,
    }))
    .sort((a, b) => a.kode.localeCompare(b.kode));
}

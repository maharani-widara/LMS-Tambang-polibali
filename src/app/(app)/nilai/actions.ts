"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { hitungNilaiMahasiswa, huruf } from "@/lib/nilai";

export async function recomputeNilaiKelas(kelasId: string) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");

  const enrollments = await prisma.kelasEnrollment.findMany({ where: { kelasId } });

  await Promise.all(
    enrollments.map(async (e) => {
      const { nilaiAkhir } = await hitungNilaiMahasiswa(kelasId, e.mahasiswaId);
      await prisma.nilai.upsert({
        where: { kelasId_mahasiswaId: { kelasId, mahasiswaId: e.mahasiswaId } },
        update: { nilaiAkhir, huruf: huruf(nilaiAkhir) },
        create: { kelasId, mahasiswaId: e.mahasiswaId, nilaiAkhir, huruf: huruf(nilaiAkhir) },
      });
    })
  );

  revalidatePath(`/nilai/${kelasId}`);
}

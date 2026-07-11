"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";

export async function enrollMahasiswa(kelasId: string, formData: FormData) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");

  const mahasiswaIds = formData.getAll("mahasiswaIds").map(String);
  if (mahasiswaIds.length === 0) return;

  await prisma.kelasEnrollment.createMany({
    data: mahasiswaIds.map((mahasiswaId) => ({ kelasId, mahasiswaId })),
  });

  revalidatePath(`/courses/${kelasId}/peserta`);
}

export async function unenrollMahasiswa(kelasId: string, mahasiswaId: string) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");

  await prisma.kelasEnrollment.deleteMany({ where: { kelasId, mahasiswaId } });
  revalidatePath(`/courses/${kelasId}/peserta`);
}

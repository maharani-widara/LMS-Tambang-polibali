"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import type { StatusPresensi } from "@/generated/prisma/enums";

const VALID_STATUS: StatusPresensi[] = ["HADIR", "IZIN", "SAKIT", "ALPA"];

export async function savePresensi(kelasId: string, pertemuanId: string, formData: FormData) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");

  const enrollments = await prisma.kelasEnrollment.findMany({ where: { kelasId } });

  await prisma.$transaction(
    enrollments.map((e) => {
      const raw = String(formData.get(`status_${e.mahasiswaId}`) ?? "ALPA");
      const status = VALID_STATUS.includes(raw as StatusPresensi) ? (raw as StatusPresensi) : "ALPA";
      return prisma.presensi.upsert({
        where: { pertemuanId_mahasiswaId: { pertemuanId, mahasiswaId: e.mahasiswaId } },
        update: { status, dicatatAt: new Date() },
        create: { pertemuanId, mahasiswaId: e.mahasiswaId, status },
      });
    })
  );

  revalidatePath(`/courses/${kelasId}/presensi`);
}

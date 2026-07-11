"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";

export async function createKelompokManual(kelasId: string, formData: FormData) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");

  const nama = String(formData.get("nama") ?? "").trim();
  const mahasiswaIds = formData.getAll("mahasiswaIds").map(String);
  if (!nama || mahasiswaIds.length === 0) throw new Error("Nama kelompok dan anggota wajib diisi.");

  await prisma.kelompok.create({
    data: {
      kelasId,
      nama,
      anggota: { create: mahasiswaIds.map((mahasiswaId) => ({ mahasiswaId })) },
    },
  });

  revalidatePath(`/courses/${kelasId}/kelompok`);
}

export async function generateKelompokAcak(kelasId: string, formData: FormData) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");

  const jumlahKelompok = Number(formData.get("jumlahKelompok") ?? 0);
  if (!jumlahKelompok || jumlahKelompok < 1) throw new Error("Jumlah kelompok tidak valid.");

  const enrollments = await prisma.kelasEnrollment.findMany({ where: { kelasId } });
  const mahasiswaIds = enrollments.map((e) => e.mahasiswaId);
  for (let i = mahasiswaIds.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [mahasiswaIds[i], mahasiswaIds[j]] = [mahasiswaIds[j], mahasiswaIds[i]];
  }

  const groups: string[][] = Array.from({ length: jumlahKelompok }, () => []);
  mahasiswaIds.forEach((id, idx) => groups[idx % jumlahKelompok].push(id));

  await prisma.$transaction(
    groups.map((members, idx) =>
      prisma.kelompok.create({
        data: {
          kelasId,
          nama: `Kelompok ${idx + 1}`,
          anggota: { create: members.map((mahasiswaId) => ({ mahasiswaId })) },
        },
      })
    )
  );

  revalidatePath(`/courses/${kelasId}/kelompok`);
}

export async function deleteKelompok(kelasId: string, kelompokId: string) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");
  await prisma.kelompok.delete({ where: { id: kelompokId } });
  revalidatePath(`/courses/${kelasId}/kelompok`);
}

"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";

export async function createCpmk(kelasId: string, formData: FormData) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");

  const kode = String(formData.get("kode") ?? "").trim().toUpperCase();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim();
  const cplIds = formData.getAll("cplIds").map(String);
  const bobotList = formData.getAll("cplBobot").map(Number);

  if (!kode || !deskripsi) throw new Error("Kode dan deskripsi wajib diisi.");

  await prisma.cpmk.create({
    data: {
      kelasId,
      kode,
      deskripsi,
      cplMap: {
        create: cplIds.map((cplId, i) => ({ cplId, bobot: bobotList[i] || 1 })),
      },
    },
  });

  revalidatePath(`/courses/${kelasId}/cpmk`);
}

export async function deleteCpmk(kelasId: string, cpmkId: string) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");
  await prisma.cpmk.delete({ where: { id: cpmkId } });
  revalidatePath(`/courses/${kelasId}/cpmk`);
}

export async function linkTugasCpmk(kelasId: string, cpmkId: string, formData: FormData) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");

  const tugasId = String(formData.get("tugasId") ?? "");
  const bobot = Number(formData.get("bobot") ?? 1) || 1;
  if (!tugasId) throw new Error("Pilih tugas.");

  await prisma.tugasCpmk.upsert({
    where: { tugasId_cpmkId: { tugasId, cpmkId } },
    update: { bobot },
    create: { tugasId, cpmkId, bobot },
  });

  revalidatePath(`/courses/${kelasId}/cpmk`);
}

export async function unlinkTugasCpmk(kelasId: string, tugasCpmkId: string) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");
  await prisma.tugasCpmk.delete({ where: { id: tugasCpmkId } });
  revalidatePath(`/courses/${kelasId}/cpmk`);
}

export async function linkSoalCpmk(kelasId: string, cpmkId: string, formData: FormData) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");

  const soalId = String(formData.get("soalId") ?? "");
  const bobot = Number(formData.get("bobot") ?? 1) || 1;
  if (!soalId) throw new Error("Pilih soal.");

  await prisma.soalCpmk.upsert({
    where: { soalId_cpmkId: { soalId, cpmkId } },
    update: { bobot },
    create: { soalId, cpmkId, bobot },
  });

  revalidatePath(`/courses/${kelasId}/cpmk`);
}

export async function unlinkSoalCpmk(kelasId: string, soalCpmkId: string) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");
  await prisma.soalCpmk.delete({ where: { id: soalCpmkId } });
  revalidatePath(`/courses/${kelasId}/cpmk`);
}

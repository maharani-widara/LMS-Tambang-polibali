"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import type { TipeSoal } from "@/generated/prisma/enums";

export async function createSoal(kelasId: string, formData: FormData) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");

  const tipe = String(formData.get("tipe") ?? "PILIHAN_GANDA") as TipeSoal;
  const pertanyaan = String(formData.get("pertanyaan") ?? "").trim();
  const bobot = Number(formData.get("bobot") ?? 10) || 10;

  if (!pertanyaan) throw new Error("Pertanyaan wajib diisi.");

  let pilihan: string | null = null;
  let jawabanBenar: string | null = null;

  if (tipe === "PILIHAN_GANDA") {
    const opsi = formData.getAll("opsi").map(String).filter((o) => o.trim() !== "");
    if (opsi.length < 2) throw new Error("Minimal 2 opsi untuk pilihan ganda.");
    pilihan = JSON.stringify(opsi);
    jawabanBenar = String(formData.get("jawabanBenar") ?? "0");
  }

  await prisma.soal.create({
    data: { kelasId, tipe, pertanyaan, bobot, pilihan, jawabanBenar },
  });

  revalidatePath(`/courses/${kelasId}/kuis/bank`);
}

export async function deleteSoal(kelasId: string, soalId: string) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");
  await prisma.soal.delete({ where: { id: soalId } });
  revalidatePath(`/courses/${kelasId}/kuis/bank`);
}

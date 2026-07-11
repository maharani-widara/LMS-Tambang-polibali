"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { saveUploadedFile } from "@/lib/upload";
import { notifyManyUsers } from "@/lib/actions/notifikasi";

export async function addMateri(kelasId: string, formData: FormData) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");

  const pertemuanId = String(formData.get("pertemuanId") ?? "");
  const judul = String(formData.get("judul") ?? "").trim();
  const wajibDibaca = formData.get("wajibDibaca") === "on";
  const file = formData.get("file") as File | null;

  if (!pertemuanId || !judul) throw new Error("Judul materi wajib diisi.");

  let fileUrl: string | undefined;
  let fileName: string | undefined;
  if (file && file.size > 0) {
    const saved = await saveUploadedFile(file, `materi/${kelasId}`);
    fileUrl = saved.url;
    fileName = saved.name;
  }

  await prisma.materi.create({
    data: { pertemuanId, judul, wajibDibaca, fileUrl, fileName },
  });

  const enrolled = await prisma.kelasEnrollment.findMany({
    where: { kelasId },
    include: { mahasiswa: { include: { user: true } } },
  });
  await notifyManyUsers(
    enrolled.map((e) => e.mahasiswa.user.id),
    { judul: "Materi baru", pesan: `Materi "${judul}" telah diunggah.`, tipe: "LAINNYA", link: `/courses/${kelasId}/materi` }
  );

  revalidatePath(`/courses/${kelasId}/materi`);
}

export async function deleteMateri(kelasId: string, materiId: string) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");
  await prisma.materi.delete({ where: { id: materiId } });
  revalidatePath(`/courses/${kelasId}/materi`);
}

export async function markMateriDibaca(kelasId: string, materiId: string) {
  const { mahasiswaId } = await getKelasContext(kelasId);
  if (!mahasiswaId) return;
  await prisma.materiProgress.upsert({
    where: { materiId_mahasiswaId: { materiId, mahasiswaId } },
    update: { dibaca: true, dibacaAt: new Date() },
    create: { materiId, mahasiswaId, dibaca: true, dibacaAt: new Date() },
  });
  revalidatePath(`/courses/${kelasId}/materi`);
}

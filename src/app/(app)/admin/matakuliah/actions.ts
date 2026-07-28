"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

export async function createMataKuliah(formData: FormData) {
  await requireRole(["ADMIN"]);

  const kode = String(formData.get("kode") ?? "").trim().toUpperCase();
  const nama = String(formData.get("nama") ?? "").trim();
  const sks = Number(formData.get("sks") ?? 0);
  const semester = Number(formData.get("semester") ?? 0);

  if (!kode || !nama || !sks || !semester) throw new Error("Semua field wajib diisi.");

  const existing = await prisma.mataKuliah.findUnique({ where: { kode } });
  if (existing) throw new Error("Kode mata kuliah sudah terdaftar.");

  await prisma.mataKuliah.create({ data: { kode, nama, sks, semester } });
  revalidatePath("/admin/matakuliah");
}

export async function updateMataKuliah(id: string, formData: FormData) {
  await requireRole(["ADMIN"]);

  const kode = String(formData.get("kode") ?? "").trim().toUpperCase();
  const nama = String(formData.get("nama") ?? "").trim();
  const sks = Number(formData.get("sks") ?? 0);
  const semester = Number(formData.get("semester") ?? 0);

  if (!kode || !nama || !sks || !semester) throw new Error("Semua field wajib diisi.");

  await prisma.mataKuliah.update({ where: { id }, data: { kode, nama, sks, semester } });
  revalidatePath("/admin/matakuliah");
}

/** Hapus katalog mata kuliah. Gagal (dengan pesan jelas) bila masih ada kelas yang berjalan untuk mata kuliah ini. */
export async function deleteMataKuliah(id: string) {
  await requireRole(["ADMIN"]);

  try {
    await prisma.mataKuliah.delete({ where: { id } });
  } catch (e) {
    if ((e as { code?: string })?.code === "P2003") {
      throw new Error(
        "Mata kuliah tidak dapat dihapus karena masih ada kelas yang berjalan untuknya. Hapus kelasnya terlebih dahulu di halaman Mata Kuliah."
      );
    }
    throw e;
  }

  revalidatePath("/admin/matakuliah");
}

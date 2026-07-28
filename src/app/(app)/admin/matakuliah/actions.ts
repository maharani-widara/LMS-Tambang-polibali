"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

/**
 * Next.js redacts messages thrown from Server Actions in production (they
 * surface to the client only as a generic "An error occurred in the Server
 * Components render..."). Expected/business-rule failures are therefore
 * returned as `{ error }` instead of thrown — see
 * node_modules/next/dist/docs/01-app/01-getting-started/10-error-handling.md.
 */
type ActionResult = { error?: string };

export async function createMataKuliah(formData: FormData): Promise<ActionResult> {
  await requireRole(["ADMIN"]);

  const kode = String(formData.get("kode") ?? "").trim().toUpperCase();
  const nama = String(formData.get("nama") ?? "").trim();
  const sks = Number(formData.get("sks") ?? 0);
  const semester = Number(formData.get("semester") ?? 0);

  if (!kode || !nama || !sks || !semester) return { error: "Semua field wajib diisi." };

  const existing = await prisma.mataKuliah.findUnique({ where: { kode } });
  if (existing) return { error: "Kode mata kuliah sudah terdaftar." };

  await prisma.mataKuliah.create({ data: { kode, nama, sks, semester } });
  revalidatePath("/admin/matakuliah");
  return {};
}

export async function updateMataKuliah(id: string, formData: FormData): Promise<ActionResult> {
  await requireRole(["ADMIN"]);

  const kode = String(formData.get("kode") ?? "").trim().toUpperCase();
  const nama = String(formData.get("nama") ?? "").trim();
  const sks = Number(formData.get("sks") ?? 0);
  const semester = Number(formData.get("semester") ?? 0);

  if (!kode || !nama || !sks || !semester) return { error: "Semua field wajib diisi." };

  try {
    await prisma.mataKuliah.update({ where: { id }, data: { kode, nama, sks, semester } });
  } catch (e) {
    if ((e as { code?: string })?.code === "P2002") {
      return { error: "Kode mata kuliah sudah dipakai mata kuliah lain." };
    }
    throw e;
  }

  revalidatePath("/admin/matakuliah");
  return {};
}

/** Hapus katalog mata kuliah. Gagal (dengan pesan jelas) bila masih ada kelas yang berjalan untuk mata kuliah ini. */
export async function deleteMataKuliah(id: string): Promise<ActionResult> {
  await requireRole(["ADMIN"]);

  try {
    await prisma.mataKuliah.delete({ where: { id } });
  } catch (e) {
    if ((e as { code?: string })?.code === "P2003") {
      return {
        error:
          "Mata kuliah tidak dapat dihapus karena masih ada kelas yang berjalan untuknya. Hapus kelasnya terlebih dahulu di halaman Mata Kuliah.",
      };
    }
    throw e;
  }

  revalidatePath("/admin/matakuliah");
  return {};
}

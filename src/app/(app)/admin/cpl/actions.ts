"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

export async function createCpl(formData: FormData) {
  await requireRole(["ADMIN", "KAPRODI"]);

  const kode = String(formData.get("kode") ?? "").trim().toUpperCase();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim();
  if (!kode || !deskripsi) throw new Error("Kode dan deskripsi wajib diisi.");

  await prisma.cpl.create({ data: { kode, deskripsi } });
  revalidatePath("/admin/cpl");
}

export async function updateCpl(id: string, formData: FormData) {
  await requireRole(["ADMIN", "KAPRODI"]);

  const kode = String(formData.get("kode") ?? "").trim().toUpperCase();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim();
  if (!kode || !deskripsi) throw new Error("Kode dan deskripsi wajib diisi.");

  await prisma.cpl.update({ where: { id }, data: { kode, deskripsi } });
  revalidatePath("/admin/cpl");
}

export async function deleteCpl(id: string) {
  await requireRole(["ADMIN", "KAPRODI"]);
  await prisma.cpl.delete({ where: { id } });
  revalidatePath("/admin/cpl");
}

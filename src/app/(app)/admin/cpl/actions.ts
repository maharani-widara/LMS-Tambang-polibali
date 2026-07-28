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

export async function createCpl(formData: FormData): Promise<ActionResult> {
  await requireRole(["ADMIN", "KAPRODI"]);

  const kode = String(formData.get("kode") ?? "").trim().toUpperCase();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim();
  if (!kode || !deskripsi) return { error: "Kode dan deskripsi wajib diisi." };

  try {
    await prisma.cpl.create({ data: { kode, deskripsi } });
  } catch (e) {
    if ((e as { code?: string })?.code === "P2002") {
      return { error: "Kode CPL sudah terdaftar." };
    }
    throw e;
  }

  revalidatePath("/admin/cpl");
  return {};
}

export async function updateCpl(id: string, formData: FormData): Promise<ActionResult> {
  await requireRole(["ADMIN", "KAPRODI"]);

  const kode = String(formData.get("kode") ?? "").trim().toUpperCase();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim();
  if (!kode || !deskripsi) return { error: "Kode dan deskripsi wajib diisi." };

  try {
    await prisma.cpl.update({ where: { id }, data: { kode, deskripsi } });
  } catch (e) {
    if ((e as { code?: string })?.code === "P2002") {
      return { error: "Kode CPL sudah dipakai CPL lain." };
    }
    throw e;
  }

  revalidatePath("/admin/cpl");
  return {};
}

export async function deleteCpl(id: string): Promise<ActionResult> {
  await requireRole(["ADMIN", "KAPRODI"]);
  await prisma.cpl.delete({ where: { id } });
  revalidatePath("/admin/cpl");
  return {};
}

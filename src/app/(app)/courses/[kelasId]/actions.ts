"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

type ActionResult = { error?: string };

/**
 * Next.js redacts messages thrown from Server Actions in production (they
 * surface to the client only as a generic "An error occurred in the Server
 * Components render..."). Expected/business-rule failures are therefore
 * returned as `{ error }` instead of thrown — see
 * node_modules/next/dist/docs/01-app/01-getting-started/10-error-handling.md.
 */
export async function updateKelas(kelasId: string, formData: FormData): Promise<ActionResult> {
  const session = await requireRole(["ADMIN", "DOSEN"]);

  const kelas = await prisma.kelas.findUniqueOrThrow({ where: { id: kelasId } });
  if (session.user.role === "DOSEN") {
    const dosen = await prisma.dosen.findUnique({ where: { userId: session.user.id } });
    if (dosen?.id !== kelas.dosenId) return { error: "Tidak diizinkan." };
  }

  const tahunAjaran = String(formData.get("tahunAjaran") ?? "").trim();
  const semesterEnum = String(formData.get("semesterEnum") ?? "Ganjil");
  const kapasitas = Number(formData.get("kapasitas") ?? 40) || 40;
  const dosenId = String(formData.get("dosenId") ?? "");

  if (!tahunAjaran) return { error: "Tahun ajaran wajib diisi." };

  await prisma.kelas.update({
    where: { id: kelasId },
    data: {
      tahunAjaran,
      semesterEnum,
      kapasitas,
      ...(session.user.role === "ADMIN" && dosenId ? { dosenId } : {}),
    },
  });

  revalidatePath(`/courses/${kelasId}`);
  return {};
}

/**
 * Hapus permanen sebuah kelas beserta seluruh isinya (materi, tugas, kuis,
 * presensi, forum, kelompok, nilai, CPMK — dihapus lewat cascade skema).
 * ActivityLog tidak di-cascade dari skema (agar riwayat aktivitas entitas
 * lain tidak hilang diam-diam), jadi dibersihkan eksplisit di sini dulu.
 */
export async function deleteKelas(kelasId: string): Promise<ActionResult> {
  await requireRole(["ADMIN"]);

  try {
    await prisma.$transaction([
      prisma.activityLog.deleteMany({ where: { kelasId } }),
      prisma.kelas.delete({ where: { id: kelasId } }),
    ]);
  } catch (e) {
    if ((e as { code?: string })?.code === "P2003") {
      return { error: "Kelas tidak dapat dihapus karena masih memiliki data terkait yang belum dibersihkan sistem." };
    }
    throw e;
  }

  revalidatePath("/courses");
  return {};
}

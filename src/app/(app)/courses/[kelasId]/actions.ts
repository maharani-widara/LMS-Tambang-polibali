"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

export async function updateKelas(kelasId: string, formData: FormData) {
  const session = await requireRole(["ADMIN", "DOSEN"]);

  const kelas = await prisma.kelas.findUniqueOrThrow({ where: { id: kelasId } });
  if (session.user.role === "DOSEN") {
    const dosen = await prisma.dosen.findUnique({ where: { userId: session.user.id } });
    if (dosen?.id !== kelas.dosenId) throw new Error("Tidak diizinkan.");
  }

  const tahunAjaran = String(formData.get("tahunAjaran") ?? "").trim();
  const semesterEnum = String(formData.get("semesterEnum") ?? "Ganjil");
  const kapasitas = Number(formData.get("kapasitas") ?? 40) || 40;
  const dosenId = String(formData.get("dosenId") ?? "");

  if (!tahunAjaran) throw new Error("Tahun ajaran wajib diisi.");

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
}

/**
 * Hapus permanen sebuah kelas beserta seluruh isinya (materi, tugas, kuis,
 * presensi, forum, kelompok, nilai, CPMK — dihapus lewat cascade skema).
 * ActivityLog tidak di-cascade dari skema (agar riwayat aktivitas entitas
 * lain tidak hilang diam-diam), jadi dibersihkan eksplisit di sini dulu.
 */
export async function deleteKelas(kelasId: string) {
  await requireRole(["ADMIN"]);

  await prisma.$transaction([
    prisma.activityLog.deleteMany({ where: { kelasId } }),
    prisma.kelas.delete({ where: { id: kelasId } }),
  ]);

  revalidatePath("/courses");
}

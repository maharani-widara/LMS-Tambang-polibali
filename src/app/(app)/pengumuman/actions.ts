"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { notifyManyUsers } from "@/lib/actions/notifikasi";

export async function createPengumuman(formData: FormData) {
  const session = await requireSession();
  if (!["ADMIN", "KAPRODI", "DOSEN"].includes(session.user.role)) throw new Error("Tidak diizinkan.");

  const judul = String(formData.get("judul") ?? "").trim();
  const isi = String(formData.get("isi") ?? "").trim();
  const kelasId = String(formData.get("kelasId") ?? "") || null;

  if (!judul || !isi) throw new Error("Judul dan isi wajib diisi.");

  if (session.user.role === "DOSEN" && kelasId) {
    const dosen = await prisma.dosen.findUnique({ where: { userId: session.user.id } });
    const kelas = await prisma.kelas.findUnique({ where: { id: kelasId } });
    if (kelas?.dosenId !== dosen?.id) throw new Error("Tidak diizinkan mengelola kelas ini.");
  }

  await prisma.pengumuman.create({
    data: { judul, isi, kelasId, authorId: session.user.id },
  });

  let targetUserIds: string[] = [];
  if (kelasId) {
    const enrolled = await prisma.kelasEnrollment.findMany({
      where: { kelasId },
      include: { mahasiswa: { include: { user: true } } },
    });
    targetUserIds = enrolled.map((e) => e.mahasiswa.user.id);
  } else {
    const allMahasiswa = await prisma.mahasiswa.findMany({ include: { user: true } });
    targetUserIds = allMahasiswa.map((m) => m.user.id);
  }
  await notifyManyUsers(targetUserIds, {
    judul: "Pengumuman baru",
    pesan: judul,
    tipe: "PENGUMUMAN",
    link: "/pengumuman",
  });

  revalidatePath("/pengumuman");
}

export async function deletePengumuman(id: string) {
  const session = await requireSession();
  const p = await prisma.pengumuman.findUnique({ where: { id } });
  if (!p) return;
  const canDelete = session.user.role === "ADMIN" || session.user.role === "KAPRODI" || p.authorId === session.user.id;
  if (!canDelete) throw new Error("Tidak diizinkan.");
  await prisma.pengumuman.delete({ where: { id } });
  revalidatePath("/pengumuman");
}

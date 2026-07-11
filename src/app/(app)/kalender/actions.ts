"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import type { TipeAgenda } from "@/generated/prisma/enums";

export async function createAgenda(formData: FormData) {
  const session = await requireSession();
  if (!["ADMIN", "KAPRODI", "DOSEN"].includes(session.user.role)) throw new Error("Tidak diizinkan.");

  const judul = String(formData.get("judul") ?? "").trim();
  const tipe = String(formData.get("tipe") ?? "LAINNYA") as TipeAgenda;
  const tanggalMulai = String(formData.get("tanggalMulai") ?? "");
  const tanggalSelesai = String(formData.get("tanggalSelesai") ?? "");
  const deskripsi = String(formData.get("deskripsi") ?? "");
  const kelasId = String(formData.get("kelasId") ?? "") || null;

  if (!judul || !tanggalMulai) throw new Error("Judul dan tanggal wajib diisi.");

  if (session.user.role === "DOSEN") {
    const dosen = await prisma.dosen.findUnique({ where: { userId: session.user.id } });
    if (kelasId) {
      const kelas = await prisma.kelas.findUnique({ where: { id: kelasId } });
      if (kelas?.dosenId !== dosen?.id) throw new Error("Tidak diizinkan mengelola kelas ini.");
    }
  }

  await prisma.kalenderEvent.create({
    data: {
      judul,
      tipe,
      tanggalMulai: new Date(tanggalMulai),
      tanggalSelesai: tanggalSelesai ? new Date(tanggalSelesai) : null,
      deskripsi,
      kelasId,
      authorId: session.user.id,
    },
  });

  revalidatePath("/kalender");
}

export async function deleteAgenda(eventId: string) {
  const session = await requireSession();
  const event = await prisma.kalenderEvent.findUnique({ where: { id: eventId } });
  if (!event) return;

  const canDelete =
    session.user.role === "ADMIN" ||
    session.user.role === "KAPRODI" ||
    event.authorId === session.user.id;
  if (!canDelete) throw new Error("Tidak diizinkan.");

  await prisma.kalenderEvent.delete({ where: { id: eventId } });
  revalidatePath("/kalender");
}

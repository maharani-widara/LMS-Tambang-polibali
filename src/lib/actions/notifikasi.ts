"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import type { TipeNotifikasi } from "@/generated/prisma/enums";

export async function markNotifikasiRead(id: string) {
  const session = await requireSession();
  await prisma.notifikasi.updateMany({
    where: { id, userId: session.user.id },
    data: { dibaca: true },
  });
  revalidatePath("/", "layout");
}

export async function markAllNotifikasiRead() {
  const session = await requireSession();
  await prisma.notifikasi.updateMany({
    where: { userId: session.user.id, dibaca: false },
    data: { dibaca: true },
  });
  revalidatePath("/", "layout");
}

export async function createNotifikasi(params: {
  userId: string;
  judul: string;
  pesan: string;
  tipe: TipeNotifikasi;
  link?: string;
}) {
  await prisma.notifikasi.create({ data: params });
}

export async function notifyManyUsers(
  userIds: string[],
  params: { judul: string; pesan: string; tipe: TipeNotifikasi; link?: string }
) {
  if (userIds.length === 0) return;
  await prisma.notifikasi.createMany({
    data: userIds.map((userId) => ({ userId, ...params })),
  });
}

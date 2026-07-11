import { prisma } from "@/lib/prisma";
import type { TipeActivity } from "@/generated/prisma/enums";

export async function logActivity(params: {
  userId: string;
  mahasiswaId?: string | null;
  kelasId?: string | null;
  tipe: TipeActivity;
  deskripsi: string;
}) {
  await prisma.activityLog.create({
    data: {
      userId: params.userId,
      mahasiswaId: params.mahasiswaId ?? null,
      kelasId: params.kelasId ?? null,
      tipe: params.tipe,
      deskripsi: params.deskripsi,
    },
  });
}

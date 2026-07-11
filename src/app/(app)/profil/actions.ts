"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { saveUploadedFile } from "@/lib/upload";

export async function updateProfilKontak(formData: FormData) {
  const session = await requireSession();
  const noHp = String(formData.get("noHp") ?? "").trim();
  const foto = formData.get("foto") as File | null;

  let fotoUrl: string | undefined;
  if (foto && foto.size > 0) {
    const saved = await saveUploadedFile(foto, "profil");
    fotoUrl = saved.url;
  }

  if (session.user.role === "MAHASISWA") {
    await prisma.mahasiswa.update({
      where: { userId: session.user.id },
      data: { noHp, ...(fotoUrl ? { fotoUrl } : {}) },
    });
  } else if (session.user.role === "DOSEN") {
    await prisma.dosen.update({
      where: { userId: session.user.id },
      data: { noHp, ...(fotoUrl ? { fotoUrl } : {}) },
    });
  }

  revalidatePath("/profil");
}

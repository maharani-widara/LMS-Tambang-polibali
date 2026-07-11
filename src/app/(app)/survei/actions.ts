"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole, requireSession } from "@/lib/session";
import type { TipePertanyaanSurvei } from "@/generated/prisma/enums";
import { notifyManyUsers } from "@/lib/actions/notifikasi";

export async function createSurvei(formData: FormData) {
  await requireRole(["ADMIN", "KAPRODI"]);

  const kelasId = String(formData.get("kelasId") ?? "");
  const judul = String(formData.get("judul") ?? "").trim();
  const bukaAt = String(formData.get("bukaAt") ?? "");
  const tutupAt = String(formData.get("tutupAt") ?? "");
  const pertanyaanText = formData.getAll("pertanyaan").map(String).filter(Boolean);
  const pertanyaanTipe = formData.getAll("pertanyaanTipe").map(String);

  if (!kelasId || !judul || !bukaAt || !tutupAt || pertanyaanText.length === 0) {
    throw new Error("Semua field wajib diisi, minimal satu pertanyaan.");
  }

  const survei = await prisma.surveiEvaluasi.create({
    data: {
      kelasId,
      judul,
      bukaAt: new Date(bukaAt),
      tutupAt: new Date(tutupAt),
      pertanyaan: {
        create: pertanyaanText.map((p, i) => ({
          pertanyaan: p,
          tipe: (pertanyaanTipe[i] as TipePertanyaanSurvei) ?? "SKALA",
          urutan: i,
        })),
      },
    },
  });

  const enrolled = await prisma.kelasEnrollment.findMany({
    where: { kelasId },
    include: { mahasiswa: { include: { user: true } } },
  });
  await notifyManyUsers(
    enrolled.map((e) => e.mahasiswa.user.id),
    {
      judul: "Survei evaluasi pembelajaran",
      pesan: `Survei "${judul}" telah dibuka. Mohon partisipasinya.`,
      tipe: "LAINNYA",
      link: `/survei/${survei.id}/isi`,
    }
  );

  revalidatePath("/survei");
  redirect("/survei");
}

export async function submitSurvei(surveiId: string, formData: FormData) {
  const session = await requireSession();
  if (session.user.role !== "MAHASISWA") throw new Error("Hanya mahasiswa yang dapat mengisi survei.");
  const mahasiswa = await prisma.mahasiswa.findUniqueOrThrow({ where: { userId: session.user.id } });

  const survei = await prisma.surveiEvaluasi.findUniqueOrThrow({
    where: { id: surveiId },
    include: { pertanyaan: true },
  });

  const now = new Date();
  if (now < survei.bukaAt || now > survei.tutupAt) throw new Error("Survei tidak sedang dibuka.");

  const existing = await prisma.surveiResponden.findUnique({
    where: { surveiId_mahasiswaId: { surveiId, mahasiswaId: mahasiswa.id } },
  });
  if (existing) throw new Error("Anda sudah mengisi survei ini.");

  await prisma.$transaction([
    ...survei.pertanyaan.map((p) => {
      if (p.tipe === "SKALA") {
        const skala = Number(formData.get(`p_${p.id}`) ?? 0);
        return prisma.surveiJawaban.create({
          data: { surveiId, pertanyaanId: p.id, jawabanSkala: skala || null },
        });
      }
      const teks = String(formData.get(`p_${p.id}`) ?? "");
      return prisma.surveiJawaban.create({
        data: { surveiId, pertanyaanId: p.id, jawabanTeks: teks || null },
      });
    }),
    prisma.surveiResponden.create({ data: { surveiId, mahasiswaId: mahasiswa.id } }),
  ]);

  revalidatePath("/survei");
  redirect("/survei");
}

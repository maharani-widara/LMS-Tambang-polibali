"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { notifyManyUsers } from "@/lib/actions/notifikasi";
import { logActivity } from "@/lib/activity";

export async function createKuis(kelasId: string, formData: FormData) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");

  const judul = String(formData.get("judul") ?? "").trim();
  const waktuMulai = String(formData.get("waktuMulai") ?? "");
  const waktuSelesai = String(formData.get("waktuSelesai") ?? "");
  const durasiMenit = Number(formData.get("durasiMenit") ?? 30) || 30;
  const maksPercobaan = Number(formData.get("maksPercobaan") ?? 1) || 1;
  const pertemuanId = String(formData.get("pertemuanId") ?? "") || null;
  const soalIds = formData.getAll("soalIds").map(String);

  if (!judul || !waktuMulai || !waktuSelesai || soalIds.length === 0) {
    throw new Error("Judul, waktu, dan minimal satu soal wajib diisi.");
  }

  const kuis = await prisma.kuis.create({
    data: {
      kelasId,
      pertemuanId,
      judul,
      waktuMulai: new Date(waktuMulai),
      waktuSelesai: new Date(waktuSelesai),
      durasiMenit,
      maksPercobaan,
      soal: { create: soalIds.map((soalId, i) => ({ soalId, urutan: i })) },
    },
  });

  const enrolled = await prisma.kelasEnrollment.findMany({
    where: { kelasId },
    include: { mahasiswa: { include: { user: true } } },
  });
  await notifyManyUsers(
    enrolled.map((e) => e.mahasiswa.user.id),
    {
      judul: "Kuis dibuka",
      pesan: `Kuis "${judul}" tersedia mulai ${new Date(waktuMulai).toLocaleString("id-ID")}.`,
      tipe: "KUIS_DIBUKA",
      link: `/courses/${kelasId}/kuis/${kuis.id}`,
    }
  );

  revalidatePath(`/courses/${kelasId}/kuis`);
  redirect(`/courses/${kelasId}/kuis/${kuis.id}`);
}

export async function startAttempt(kelasId: string, kuisId: string) {
  const { mahasiswaId } = await getKelasContext(kelasId);
  if (!mahasiswaId) throw new Error("Hanya mahasiswa yang dapat mengerjakan kuis.");

  const kuis = await prisma.kuis.findUniqueOrThrow({ where: { id: kuisId } });
  const now = new Date();
  if (now < kuis.waktuMulai || now > kuis.waktuSelesai) {
    throw new Error("Kuis tidak sedang dibuka.");
  }

  const existingAttempts = await prisma.kuisAttempt.count({ where: { kuisId, mahasiswaId } });
  if (existingAttempts >= kuis.maksPercobaan) {
    throw new Error("Batas percobaan kuis sudah tercapai.");
  }

  const attempt = await prisma.kuisAttempt.create({
    data: { kuisId, mahasiswaId, percobaanKe: existingAttempts + 1 },
  });

  redirect(`/courses/${kelasId}/kuis/${kuisId}/attempt/${attempt.id}`);
}

export async function submitAttempt(kelasId: string, kuisId: string, attemptId: string, formData: FormData) {
  const { session, mahasiswaId } = await getKelasContext(kelasId);
  if (!mahasiswaId) throw new Error("Tidak diizinkan.");

  const attempt = await prisma.kuisAttempt.findUniqueOrThrow({ where: { id: attemptId } });
  if (attempt.mahasiswaId !== mahasiswaId) throw new Error("Tidak diizinkan.");
  if (attempt.selesaiAt) redirect(`/courses/${kelasId}/kuis/${kuisId}`);

  const kuisSoal = await prisma.kuisSoal.findMany({ where: { kuisId }, include: { soal: true } });

  let totalBobot = 0;
  let totalSkorOtomatis = 0;
  let adaEsai = false;

  await prisma.$transaction(
    kuisSoal.map(({ soal }) => {
      const jawabanText = String(formData.get(`jawaban_${soal.id}`) ?? "");
      totalBobot += soal.bobot;

      if (soal.tipe === "PILIHAN_GANDA") {
        const benar = jawabanText === soal.jawabanBenar;
        if (benar) totalSkorOtomatis += soal.bobot;
        return prisma.kuisJawaban.upsert({
          where: { attemptId_soalId: { attemptId, soalId: soal.id } },
          update: { jawabanText, benar, skor: benar ? soal.bobot : 0, dinilaiManual: false },
          create: { attemptId, soalId: soal.id, jawabanText, benar, skor: benar ? soal.bobot : 0 },
        });
      }

      adaEsai = true;
      return prisma.kuisJawaban.upsert({
        where: { attemptId_soalId: { attemptId, soalId: soal.id } },
        update: { jawabanText, dinilaiManual: false },
        create: { attemptId, soalId: soal.id, jawabanText },
      });
    })
  );

  await prisma.kuisAttempt.update({
    where: { id: attemptId },
    data: {
      selesaiAt: new Date(),
      skor: adaEsai ? null : totalBobot > 0 ? Math.round((totalSkorOtomatis / totalBobot) * 100) : 0,
    },
  });

  const kuis = await prisma.kuis.findUnique({ where: { id: kuisId } });
  await logActivity({
    userId: session.user.id,
    mahasiswaId,
    kelasId,
    tipe: "KERJAKAN_KUIS",
    deskripsi: `Menyelesaikan kuis "${kuis?.judul ?? ""}"`,
  });

  revalidatePath(`/courses/${kelasId}/kuis/${kuisId}`);
  redirect(`/courses/${kelasId}/kuis/${kuisId}`);
}

export async function gradeEsai(kelasId: string, kuisId: string, formData: FormData) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");

  const jawabanId = String(formData.get("jawabanId") ?? "");
  const skor = Number(formData.get("skor") ?? 0);

  const jawaban = await prisma.kuisJawaban.update({
    where: { id: jawabanId },
    data: { skor, dinilaiManual: true },
    include: { attempt: { include: { jawaban: true } } },
  });

  const allGraded = jawaban.attempt.jawaban.every((j) => j.skor != null);
  if (allGraded) {
    const totalSkor = jawaban.attempt.jawaban.reduce((a, j) => a + (j.skor ?? 0), 0);
    const soalList = await prisma.soal.findMany({
      where: { id: { in: jawaban.attempt.jawaban.map((j) => j.soalId) } },
    });
    const totalBobot = soalList.reduce((a, s) => a + s.bobot, 0) || 1;
    await prisma.kuisAttempt.update({
      where: { id: jawaban.attemptId },
      data: { skor: Math.round((totalSkor / totalBobot) * 100) },
    });
  }

  revalidatePath(`/courses/${kelasId}/kuis/${kuisId}/nilai`);
}

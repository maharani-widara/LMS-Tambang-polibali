"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { saveUploadedFile } from "@/lib/upload";
import { notifyManyUsers } from "@/lib/actions/notifikasi";
import { logActivity } from "@/lib/activity";

export async function createTugas(kelasId: string, formData: FormData) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");

  const judul = String(formData.get("judul") ?? "").trim();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim();
  const tipe = String(formData.get("tipe") ?? "INDIVIDU") as "INDIVIDU" | "KELOMPOK";
  const deadlineRaw = String(formData.get("deadline") ?? "");
  const pertemuanId = String(formData.get("pertemuanId") ?? "") || null;
  const rubrikNama = formData.getAll("rubrikNama").map(String).filter(Boolean);
  const rubrikSkor = formData.getAll("rubrikSkorMaks").map(String).filter(Boolean);

  if (!judul || !deadlineRaw) throw new Error("Judul dan deadline wajib diisi.");

  const tugas = await prisma.tugas.create({
    data: {
      kelasId,
      pertemuanId,
      judul,
      deskripsi,
      tipe,
      deadline: new Date(deadlineRaw),
      rubrik: {
        create: rubrikNama.map((nama, i) => ({
          nama,
          skorMaks: Number(rubrikSkor[i] ?? 100) || 100,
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
      judul: "Tugas baru",
      pesan: `Tugas "${judul}" telah dibuat. Batas waktu: ${new Date(deadlineRaw).toLocaleDateString("id-ID")}.`,
      tipe: "TUGAS_BARU",
      link: `/courses/${kelasId}/tugas/${tugas.id}`,
    }
  );

  revalidatePath(`/courses/${kelasId}/tugas`);
  redirect(`/courses/${kelasId}/tugas/${tugas.id}`);
}

export async function submitTugas(kelasId: string, tugasId: string, formData: FormData) {
  const { session, mahasiswaId } = await getKelasContext(kelasId);
  if (!mahasiswaId) throw new Error("Hanya mahasiswa yang dapat mengumpulkan tugas.");

  const tugas = await prisma.tugas.findUniqueOrThrow({ where: { id: tugasId } });
  const file = formData.get("file") as File | null;
  const catatan = String(formData.get("catatan") ?? "");
  if (!file || file.size === 0) throw new Error("File tugas wajib diunggah.");

  const saved = await saveUploadedFile(file, `tugas/${kelasId}`);
  const terlambat = new Date() > tugas.deadline;

  if (tugas.tipe === "KELOMPOK") {
    const anggota = await prisma.kelompokAnggota.findFirst({
      where: { mahasiswaId, kelompok: { kelasId } },
    });
    if (!anggota) throw new Error("Anda belum tergabung dalam kelompok untuk kelas ini.");

    const existing = await prisma.tugasSubmission.findFirst({
      where: { tugasId, kelompokId: anggota.kelompokId },
    });
    if (existing) {
      await prisma.tugasSubmission.update({
        where: { id: existing.id },
        data: { fileUrl: saved.url, fileName: saved.name, catatan, submittedAt: new Date(), terlambat },
      });
    } else {
      await prisma.tugasSubmission.create({
        data: {
          tugasId,
          kelompokId: anggota.kelompokId,
          fileUrl: saved.url,
          fileName: saved.name,
          catatan,
          terlambat,
        },
      });
    }
  } else {
    const existing = await prisma.tugasSubmission.findFirst({ where: { tugasId, mahasiswaId } });
    if (existing) {
      await prisma.tugasSubmission.update({
        where: { id: existing.id },
        data: { fileUrl: saved.url, fileName: saved.name, catatan, submittedAt: new Date(), terlambat },
      });
    } else {
      await prisma.tugasSubmission.create({
        data: { tugasId, mahasiswaId, fileUrl: saved.url, fileName: saved.name, catatan, terlambat },
      });
    }
  }

  await logActivity({
    userId: session.user.id,
    mahasiswaId,
    kelasId,
    tipe: "SUBMIT_TUGAS",
    deskripsi: `Mengumpulkan tugas "${tugas.judul}"`,
  });

  revalidatePath(`/courses/${kelasId}/tugas/${tugasId}`);
}

export async function gradeSubmission(kelasId: string, submissionId: string, formData: FormData) {
  const { canEdit } = await getKelasContext(kelasId);
  if (!canEdit) throw new Error("Tidak diizinkan.");

  const feedback = String(formData.get("feedback") ?? "");
  const rubrikIds = formData.getAll("rubrikKriteriaId").map(String);
  const skorValues = formData.getAll("skor").map(Number);
  const nilaiLangsung = formData.get("nilaiAkhir");

  let nilaiAkhir: number;

  if (rubrikIds.length > 0) {
    const kriteria = await prisma.rubrikKriteria.findMany({ where: { id: { in: rubrikIds } } });
    const totalMaks = kriteria.reduce((a, k) => a + k.skorMaks, 0) || 1;
    const totalSkor = skorValues.reduce((a, v) => a + (Number.isFinite(v) ? v : 0), 0);
    nilaiAkhir = Math.round((totalSkor / totalMaks) * 100 * 100) / 100;

    await prisma.$transaction(
      rubrikIds.map((rubrikKriteriaId, i) =>
        prisma.submissionSkorItem.upsert({
          where: { submissionId_rubrikKriteriaId: { submissionId, rubrikKriteriaId } },
          update: { skor: skorValues[i] ?? 0 },
          create: { submissionId, rubrikKriteriaId, skor: skorValues[i] ?? 0 },
        })
      )
    );
  } else {
    nilaiAkhir = Number(nilaiLangsung ?? 0);
  }

  const submission = await prisma.tugasSubmission.update({
    where: { id: submissionId },
    data: { nilaiAkhir, feedback, dinilaiAt: new Date() },
    include: {
      mahasiswa: { include: { user: true } },
      kelompok: { include: { anggota: { include: { mahasiswa: { include: { user: true } } } } } },
      tugas: true,
    },
  });

  const userIds = submission.mahasiswa
    ? [submission.mahasiswa.user.id]
    : (submission.kelompok?.anggota.map((a) => a.mahasiswa.user.id) ?? []);

  await notifyManyUsers(userIds, {
    judul: "Nilai & feedback baru",
    pesan: `Tugas "${submission.tugas.judul}" telah dinilai (${nilaiAkhir}).`,
    tipe: "NILAI_FEEDBACK",
    link: `/courses/${kelasId}/tugas/${submission.tugasId}`,
  });

  revalidatePath(`/courses/${kelasId}/tugas/${submission.tugasId}`);
}

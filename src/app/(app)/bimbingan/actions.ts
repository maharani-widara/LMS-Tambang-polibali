"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { notifyManyUsers } from "@/lib/actions/notifikasi";
import type { StatusBimbingan } from "@/generated/prisma/enums";

async function requireMahasiswa() {
  const session = await requireSession();
  if (session.user.role !== "MAHASISWA") throw new Error("Hanya mahasiswa yang dapat mengajukan bimbingan.");
  const mahasiswa = await prisma.mahasiswa.findUniqueOrThrow({ where: { userId: session.user.id } });
  return { session, mahasiswa };
}

async function requireDosenOrProdi() {
  const session = await requireSession();
  if (!["DOSEN", "KAPRODI", "ADMIN"].includes(session.user.role)) throw new Error("Tidak diizinkan.");
  const dosen =
    session.user.role === "DOSEN" ? await prisma.dosen.findUnique({ where: { userId: session.user.id } }) : null;
  return { session, dosen };
}

export async function ajukanTA(formData: FormData) {
  const { mahasiswa } = await requireMahasiswa();

  const judul = String(formData.get("judul") ?? "").trim();
  const abstraksi = String(formData.get("abstraksi") ?? "").trim();
  if (!judul) throw new Error("Judul TA wajib diisi.");

  await prisma.bimbinganTA.create({
    data: { mahasiswaId: mahasiswa.id, judul, abstraksi },
  });

  revalidatePath("/bimbingan");
}

export async function ajukanPKL(formData: FormData) {
  const { mahasiswa } = await requireMahasiswa();

  const perusahaan = String(formData.get("perusahaan") ?? "").trim();
  const lokasi = String(formData.get("lokasi") ?? "").trim();
  const tanggalMulai = String(formData.get("tanggalMulai") ?? "");
  const tanggalSelesai = String(formData.get("tanggalSelesai") ?? "");
  if (!perusahaan || !lokasi) throw new Error("Perusahaan dan lokasi wajib diisi.");

  await prisma.bimbinganPKL.create({
    data: {
      mahasiswaId: mahasiswa.id,
      perusahaan,
      lokasi,
      tanggalMulai: tanggalMulai ? new Date(tanggalMulai) : null,
      tanggalSelesai: tanggalSelesai ? new Date(tanggalSelesai) : null,
    },
  });

  revalidatePath("/bimbingan");
}

export async function assignDosenTA(id: string, formData: FormData) {
  const session = await requireSession();
  if (!["KAPRODI", "ADMIN"].includes(session.user.role)) throw new Error("Tidak diizinkan.");

  const dosenPembimbingId = String(formData.get("dosenPembimbingId") ?? "");
  const bimbingan = await prisma.bimbinganTA.update({
    where: { id },
    data: { dosenPembimbingId: dosenPembimbingId || null, status: "DISETUJUI" },
    include: { mahasiswa: { include: { user: true } }, dosenPembimbing: { include: { user: true } } },
  });

  if (bimbingan.dosenPembimbing) {
    await notifyManyUsers([bimbingan.dosenPembimbing.user.id], {
      judul: "Penugasan pembimbing TA",
      pesan: `Anda ditugaskan membimbing TA "${bimbingan.judul}".`,
      tipe: "BIMBINGAN",
      link: `/bimbingan/ta/${id}`,
    });
  }
  await notifyManyUsers([bimbingan.mahasiswa.user.id], {
    judul: "Dosen pembimbing TA ditetapkan",
    pesan: `Pengajuan TA Anda telah disetujui.`,
    tipe: "BIMBINGAN",
    link: `/bimbingan/ta/${id}`,
  });

  revalidatePath("/bimbingan");
}

export async function assignDosenPKL(id: string, formData: FormData) {
  const session = await requireSession();
  if (!["KAPRODI", "ADMIN"].includes(session.user.role)) throw new Error("Tidak diizinkan.");

  const dosenPembimbingId = String(formData.get("dosenPembimbingId") ?? "");
  const pembimbingLapangan = String(formData.get("pembimbingLapangan") ?? "").trim();

  await prisma.bimbinganPKL.update({
    where: { id },
    data: { dosenPembimbingId: dosenPembimbingId || null, pembimbingLapangan: pembimbingLapangan || undefined, status: "DISETUJUI" },
  });

  revalidatePath("/bimbingan");
}

export async function setStatusTA(id: string, status: StatusBimbingan) {
  const { dosen, session } = await requireDosenOrProdi();
  const bimbingan = await prisma.bimbinganTA.findUniqueOrThrow({ where: { id } });
  if (session.user.role === "DOSEN" && bimbingan.dosenPembimbingId !== dosen?.id) {
    throw new Error("Tidak diizinkan.");
  }
  await prisma.bimbinganTA.update({ where: { id }, data: { status } });
  revalidatePath(`/bimbingan/ta/${id}`);
  revalidatePath("/bimbingan");
}

export async function setStatusPKL(id: string, status: StatusBimbingan) {
  const { dosen, session } = await requireDosenOrProdi();
  const bimbingan = await prisma.bimbinganPKL.findUniqueOrThrow({ where: { id } });
  if (session.user.role === "DOSEN" && bimbingan.dosenPembimbingId !== dosen?.id) {
    throw new Error("Tidak diizinkan.");
  }
  await prisma.bimbinganPKL.update({ where: { id }, data: { status } });
  revalidatePath(`/bimbingan/pkl/${id}`);
  revalidatePath("/bimbingan");
}

export async function tambahSesiTA(bimbinganTaId: string, formData: FormData) {
  const { dosen, session } = await requireDosenOrProdi();
  if (session.user.role !== "DOSEN" || !dosen) throw new Error("Hanya dosen pembimbing yang dapat mencatat sesi.");

  const bimbingan = await prisma.bimbinganTA.findUniqueOrThrow({
    where: { id: bimbinganTaId },
    include: { mahasiswa: { include: { user: true } } },
  });
  if (bimbingan.dosenPembimbingId !== dosen.id) throw new Error("Tidak diizinkan.");

  const catatan = String(formData.get("catatan") ?? "").trim();
  const progres = String(formData.get("progres") ?? "").trim();
  const ttdDosenData = String(formData.get("ttdDosenData") ?? "");
  if (!catatan) throw new Error("Catatan bimbingan wajib diisi.");

  await prisma.sesiBimbinganTA.create({
    data: {
      bimbinganTaId,
      catatan,
      progres,
      dosenId: dosen.id,
      ttdDosenAt: ttdDosenData ? new Date() : null,
      ttdDosenData: ttdDosenData || null,
    },
  });

  if (bimbingan.status === "DIAJUKAN" || bimbingan.status === "DISETUJUI") {
    await prisma.bimbinganTA.update({ where: { id: bimbinganTaId }, data: { status: "BERJALAN" } });
  }

  await notifyManyUsers([bimbingan.mahasiswa.user.id], {
    judul: "Sesi bimbingan TA baru dicatat",
    pesan: `Dosen mencatat sesi bimbingan baru untuk TA "${bimbingan.judul}".`,
    tipe: "BIMBINGAN",
    link: `/bimbingan/ta/${bimbinganTaId}`,
  });

  revalidatePath(`/bimbingan/ta/${bimbinganTaId}`);
}

export async function tambahSesiPKL(bimbinganPklId: string, formData: FormData) {
  const { dosen, session } = await requireDosenOrProdi();
  if (session.user.role !== "DOSEN" || !dosen) throw new Error("Hanya dosen pembimbing yang dapat mencatat sesi.");

  const bimbingan = await prisma.bimbinganPKL.findUniqueOrThrow({
    where: { id: bimbinganPklId },
    include: { mahasiswa: { include: { user: true } } },
  });
  if (bimbingan.dosenPembimbingId !== dosen.id) throw new Error("Tidak diizinkan.");

  const catatan = String(formData.get("catatan") ?? "").trim();
  const ttdDosenData = String(formData.get("ttdDosenData") ?? "");
  if (!catatan) throw new Error("Catatan bimbingan wajib diisi.");

  await prisma.sesiBimbinganPKL.create({
    data: {
      bimbinganPklId,
      catatan,
      dosenId: dosen.id,
      ttdDosenAt: ttdDosenData ? new Date() : null,
      ttdDosenData: ttdDosenData || null,
    },
  });

  if (bimbingan.status === "DIAJUKAN" || bimbingan.status === "DISETUJUI") {
    await prisma.bimbinganPKL.update({ where: { id: bimbinganPklId }, data: { status: "BERJALAN" } });
  }

  await notifyManyUsers([bimbingan.mahasiswa.user.id], {
    judul: "Sesi bimbingan PKL baru dicatat",
    pesan: `Dosen mencatat sesi bimbingan PKL baru.`,
    tipe: "BIMBINGAN",
    link: `/bimbingan/pkl/${bimbinganPklId}`,
  });

  revalidatePath(`/bimbingan/pkl/${bimbinganPklId}`);
}

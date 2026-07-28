"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

export async function createAngkatan(formData: FormData) {
  await requireRole(["ADMIN"]);
  const tahun = Number(formData.get("tahun") ?? 0);
  if (!tahun) throw new Error("Tahun angkatan tidak valid.");

  await prisma.angkatan.create({ data: { tahun, label: `Angkatan ${tahun}` } });
  revalidatePath("/admin/pengguna");
}

export async function createMahasiswaManual(formData: FormData) {
  await requireRole(["ADMIN"]);

  const nim = String(formData.get("nim") ?? "").trim();
  const namaLengkap = String(formData.get("namaLengkap") ?? "").trim();
  const angkatanId = String(formData.get("angkatanId") ?? "");
  const semesterSaatIni = Number(formData.get("semesterSaatIni") ?? 1) || 1;
  const emailInput = String(formData.get("email") ?? "").trim();

  if (!nim || !namaLengkap || !angkatanId) throw new Error("NIM, nama, dan angkatan wajib diisi.");

  const existing = await prisma.mahasiswa.findUnique({ where: { nim } });
  if (existing) throw new Error("NIM sudah terdaftar.");

  const email = emailInput || `${nim}@student.polibali.ac.id`;
  const passwordHash = await bcrypt.hash(nim, 10);

  await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: "MAHASISWA",
      mahasiswa: { create: { nim, namaLengkap, angkatanId, semesterSaatIni } },
    },
  });

  revalidatePath("/admin/pengguna");
}

export async function createDosenManual(formData: FormData) {
  await requireRole(["ADMIN"]);

  const nip = String(formData.get("nip") ?? "").trim();
  const namaLengkap = String(formData.get("namaLengkap") ?? "").trim();
  const emailInput = String(formData.get("email") ?? "").trim();

  if (!nip || !namaLengkap) throw new Error("NIP dan nama wajib diisi.");

  const existing = await prisma.dosen.findUnique({ where: { nip } });
  if (existing) throw new Error("NIP sudah terdaftar.");

  const email = emailInput || `${nip}@polibali.ac.id`;
  const passwordHash = await bcrypt.hash(nip, 10);

  await prisma.user.create({
    data: { email, passwordHash, role: "DOSEN", dosen: { create: { nip, namaLengkap } } },
  });

  revalidatePath("/admin/pengguna");
}

export async function toggleUserActive(userId: string) {
  await requireRole(["ADMIN"]);
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId } });
  await prisma.user.update({ where: { id: userId }, data: { isActive: !user.isActive } });
  revalidatePath("/admin/pengguna");
}

export async function updateMahasiswa(mahasiswaId: string, formData: FormData) {
  await requireRole(["ADMIN"]);

  const namaLengkap = String(formData.get("namaLengkap") ?? "").trim();
  const angkatanId = String(formData.get("angkatanId") ?? "");
  const semesterSaatIni = Number(formData.get("semesterSaatIni") ?? 1) || 1;
  const noHp = String(formData.get("noHp") ?? "").trim();

  if (!namaLengkap || !angkatanId) throw new Error("Nama dan angkatan wajib diisi.");

  await prisma.mahasiswa.update({
    where: { id: mahasiswaId },
    data: { namaLengkap, angkatanId, semesterSaatIni, noHp: noHp || null },
  });

  revalidatePath("/admin/pengguna");
}

export async function updateDosen(dosenId: string, formData: FormData) {
  await requireRole(["ADMIN"]);

  const namaLengkap = String(formData.get("namaLengkap") ?? "").trim();
  const noHp = String(formData.get("noHp") ?? "").trim();

  if (!namaLengkap) throw new Error("Nama wajib diisi.");

  await prisma.dosen.update({ where: { id: dosenId }, data: { namaLengkap, noHp: noHp || null } });
  revalidatePath("/admin/pengguna");
}

/**
 * Hapus permanen akun mahasiswa beserta seluruh riwayat akademiknya (nilai,
 * presensi, submission, dsb — dihapus lewat cascade skema saat User dihapus).
 * ActivityLog dan TugasSubmission tidak di-cascade dari skema (agar riwayat
 * aktivitas tidak hilang diam-diam saat entitas lain dihapus), jadi keduanya
 * dibersihkan eksplisit di sini sebelum menghapus User.
 */
export async function deleteMahasiswa(mahasiswaId: string) {
  await requireRole(["ADMIN"]);

  const mahasiswa = await prisma.mahasiswa.findUniqueOrThrow({ where: { id: mahasiswaId } });

  await prisma.$transaction([
    prisma.activityLog.deleteMany({ where: { mahasiswaId } }),
    prisma.tugasSubmission.deleteMany({ where: { mahasiswaId } }),
    prisma.user.delete({ where: { id: mahasiswa.userId } }),
  ]);

  revalidatePath("/admin/pengguna");
}

/** Hapus permanen akun dosen. Gagal (dengan pesan jelas) bila dosen masih mengampu kelas atau membimbing mahasiswa. */
export async function deleteDosen(dosenId: string) {
  await requireRole(["ADMIN"]);

  const dosen = await prisma.dosen.findUniqueOrThrow({ where: { id: dosenId } });

  try {
    await prisma.user.delete({ where: { id: dosen.userId } });
  } catch (e) {
    if ((e as { code?: string })?.code === "P2003") {
      throw new Error(
        "Dosen tidak dapat dihapus karena masih mengampu kelas, menjadi dosen pembimbing akademik, atau membimbing TA/PKL mahasiswa. Pindahkan tanggung jawab tersebut ke dosen lain terlebih dahulu."
      );
    }
    throw e;
  }

  revalidatePath("/admin/pengguna");
}

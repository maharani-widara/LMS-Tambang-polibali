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

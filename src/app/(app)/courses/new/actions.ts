"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";

export async function createKelas(formData: FormData) {
  const session = await requireRole(["ADMIN", "DOSEN"]);

  const kode = String(formData.get("kode") ?? "").trim().toUpperCase();
  const nama = String(formData.get("nama") ?? "").trim();
  const sks = Number(formData.get("sks") ?? 0);
  const semester = Number(formData.get("semester") ?? 0);
  const tahunAjaran = String(formData.get("tahunAjaran") ?? "").trim();
  const semesterEnum = String(formData.get("semesterEnum") ?? "Ganjil");
  const jumlahPertemuan = Number(formData.get("jumlahPertemuan") ?? 14) || 14;
  let dosenId = String(formData.get("dosenId") ?? "");

  if (!kode || !nama || !sks || !semester || !tahunAjaran) {
    throw new Error("Semua field wajib diisi.");
  }

  if (session.user.role === "DOSEN") {
    const dosen = await prisma.dosen.findUnique({ where: { userId: session.user.id } });
    if (!dosen) throw new Error("Profil dosen tidak ditemukan.");
    dosenId = dosen.id;
  }
  if (!dosenId) throw new Error("Dosen pengampu wajib dipilih.");

  const mataKuliah = await prisma.mataKuliah.upsert({
    where: { kode },
    update: { nama, sks, semester },
    create: { kode, nama, sks, semester },
  });

  const kelas = await prisma.kelas.create({
    data: {
      mataKuliahId: mataKuliah.id,
      dosenId,
      tahunAjaran,
      semesterEnum,
      pertemuan: {
        create: Array.from({ length: jumlahPertemuan }, (_, i) => ({
          nomor: i + 1,
          judul: `Pertemuan ${i + 1}`,
        })),
      },
    },
  });

  redirect(`/courses/${kelas.id}`);
}

"use server";

import * as XLSX from "xlsx";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { IMPORT_COLUMNS, type ImportType, type ParsedRow } from "@/lib/import";

function readSheet(buffer: ArrayBuffer): Record<string, string>[] {
  const workbook = XLSX.read(buffer, { type: "array" });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet, { defval: "" });
  return rows;
}

export async function parseImportFile(type: ImportType, formData: FormData): Promise<ParsedRow[]> {
  await requireRole(["ADMIN"]);

  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) throw new Error("File wajib diunggah.");

  const buffer = await file.arrayBuffer();
  const rawRows = readSheet(buffer);
  const columns = IMPORT_COLUMNS[type];

  const seenKeys = new Set<string>();
  const result: ParsedRow[] = [];

  for (let i = 0; i < rawRows.length; i++) {
    const raw = rawRows[i];
    const data: Record<string, string> = {};
    for (const col of columns) data[col] = String(raw[col] ?? "").trim();

    const errors: string[] = [];

    if (type === "mahasiswa") {
      if (!data["NIM"]) errors.push("NIM kosong");
      if (!data["Nama Lengkap"]) errors.push("Nama kosong");
      if (!data["Angkatan"] || Number.isNaN(Number(data["Angkatan"]))) errors.push("Angkatan tidak valid");
      const key = `nim:${data["NIM"]}`;
      if (data["NIM"] && seenKeys.has(key)) errors.push("NIM duplikat di file");
      seenKeys.add(key);
      if (data["NIM"]) {
        const exists = await prisma.mahasiswa.findUnique({ where: { nim: data["NIM"] } });
        if (exists) errors.push("NIM sudah terdaftar di sistem");
      }
    } else if (type === "dosen") {
      if (!data["NIP"]) errors.push("NIP kosong");
      if (!data["Nama Lengkap"]) errors.push("Nama kosong");
      const key = `nip:${data["NIP"]}`;
      if (data["NIP"] && seenKeys.has(key)) errors.push("NIP duplikat di file");
      seenKeys.add(key);
      if (data["NIP"]) {
        const exists = await prisma.dosen.findUnique({ where: { nip: data["NIP"] } });
        if (exists) errors.push("NIP sudah terdaftar di sistem");
      }
    } else if (type === "matakuliah") {
      if (!data["Kode"]) errors.push("Kode kosong");
      if (!data["Nama"]) errors.push("Nama kosong");
      if (!data["SKS"] || Number.isNaN(Number(data["SKS"]))) errors.push("SKS tidak valid");
      if (!data["Semester"] || Number.isNaN(Number(data["Semester"]))) errors.push("Semester tidak valid");
      const key = `kode:${data["Kode"]}`;
      if (data["Kode"] && seenKeys.has(key)) errors.push("Kode duplikat di file");
      seenKeys.add(key);
    } else {
      if (!data["Kode"]) errors.push("Kode kosong");
      if (!data["Deskripsi"]) errors.push("Deskripsi kosong");
      const key = `kode:${data["Kode"]}`;
      if (data["Kode"] && seenKeys.has(key)) errors.push("Kode duplikat di file");
      seenKeys.add(key);
    }

    result.push({ rowNum: i + 2, data, errors });
  }

  return result;
}

export async function commitImport(type: ImportType, validRows: Record<string, string>[]) {
  const session = await requireRole(["ADMIN"]);
  if (validRows.length === 0) return { success: 0 };

  let success = 0;

  if (type === "mahasiswa") {
    const angkatanCache = new Map<number, string>();
    for (const row of validRows) {
      const tahun = Number(row["Angkatan"]);
      let angkatanId = angkatanCache.get(tahun);
      if (!angkatanId) {
        const angkatan = await prisma.angkatan.upsert({
          where: { tahun },
          update: {},
          create: { tahun, label: `Angkatan ${tahun}` },
        });
        angkatanId = angkatan.id;
        angkatanCache.set(tahun, angkatanId);
      }

      const email = row["Email"] || `${row["NIM"]}@student.polibali.ac.id`;
      const passwordHash = await bcrypt.hash(row["NIM"], 10);

      await prisma.user.create({
        data: {
          email,
          passwordHash,
          role: "MAHASISWA",
          mahasiswa: {
            create: {
              nim: row["NIM"],
              namaLengkap: row["Nama Lengkap"],
              angkatanId,
              semesterSaatIni: Number(row["Semester Saat Ini"]) || 1,
              statusAktif: row["Status Aktif"].toLowerCase() !== "nonaktif",
              noHp: row["No HP"] || null,
            },
          },
        },
      });
      success++;
    }
  } else if (type === "dosen") {
    for (const row of validRows) {
      const email = row["Email"] || `${row["NIP"]}@polibali.ac.id`;
      const passwordHash = await bcrypt.hash(row["NIP"], 10);
      await prisma.user.create({
        data: {
          email,
          passwordHash,
          role: "DOSEN",
          dosen: {
            create: {
              nip: row["NIP"],
              namaLengkap: row["Nama Lengkap"],
              noHp: row["No HP"] || null,
            },
          },
        },
      });
      success++;
    }
  } else if (type === "matakuliah") {
    for (const row of validRows) {
      await prisma.mataKuliah.upsert({
        where: { kode: row["Kode"] },
        update: { nama: row["Nama"], sks: Number(row["SKS"]), semester: Number(row["Semester"]) },
        create: {
          kode: row["Kode"],
          nama: row["Nama"],
          sks: Number(row["SKS"]),
          semester: Number(row["Semester"]),
        },
      });
      success++;
    }
  } else {
    for (const row of validRows) {
      await prisma.cpl.upsert({
        where: { kode: row["Kode"] },
        update: { deskripsi: row["Deskripsi"] },
        create: { kode: row["Kode"], deskripsi: row["Deskripsi"] },
      });
      success++;
    }
  }

  await prisma.importBatch.create({
    data: {
      tipe: type.toUpperCase(),
      fileName: `import-${type}`,
      totalRows: validRows.length,
      successRows: success,
      errorRows: 0,
      uploadedById: session.user.id,
    },
  });

  revalidatePath("/admin/import");
  revalidatePath("/admin/pengguna");
  return { success };
}

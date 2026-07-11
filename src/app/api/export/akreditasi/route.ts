import * as XLSX from "xlsx";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/session";
import { hitungCplAngkatan } from "@/lib/cpl";
import { hitungNilaiMahasiswa, huruf } from "@/lib/nilai";

export async function GET(req: Request) {
  await requireRole(["ADMIN", "KAPRODI"]);

  const { searchParams } = new URL(req.url);
  const angkatanTahun = searchParams.get("angkatan");
  const angkatan = angkatanTahun ? await prisma.angkatan.findUnique({ where: { tahun: Number(angkatanTahun) } }) : null;

  const mahasiswaList = await prisma.mahasiswa.findMany({
    where: angkatan ? { angkatanId: angkatan.id } : undefined,
    include: {
      angkatan: true,
      enrollments: { include: { kelas: { include: { mataKuliah: true } } } },
    },
    orderBy: { namaLengkap: "asc" },
  });

  const cplRows = (await hitungCplAngkatan(angkatan?.id)).map((c) => ({
    Kode: c.kode,
    Deskripsi: c.deskripsi,
    "Capaian (%)": c.persen ?? "",
  }));

  const nilaiRows: Record<string, string | number>[] = [];
  const presensiRows: Record<string, string | number>[] = [];

  for (const m of mahasiswaList) {
    for (const e of m.enrollments) {
      const nilai = await hitungNilaiMahasiswa(e.kelasId, m.id);
      nilaiRows.push({
        NIM: m.nim,
        Nama: m.namaLengkap,
        Angkatan: m.angkatan.tahun,
        "Kode MK": e.kelas.mataKuliah.kode,
        "Mata Kuliah": e.kelas.mataKuliah.nama,
        "Rata Tugas": nilai.avgTugas ?? "",
        "Rata Kuis": nilai.avgKuis ?? "",
        "Nilai Akhir": nilai.nilaiAkhir ?? "",
        Huruf: huruf(nilai.nilaiAkhir),
      });

      const totalPertemuan = await prisma.pertemuan.count({ where: { kelasId: e.kelasId } });
      const hadir = await prisma.presensi.count({ where: { pertemuan: { kelasId: e.kelasId }, mahasiswaId: m.id, status: "HADIR" } });
      presensiRows.push({
        NIM: m.nim,
        Nama: m.namaLengkap,
        "Kode MK": e.kelas.mataKuliah.kode,
        "Mata Kuliah": e.kelas.mataKuliah.nama,
        Hadir: hadir,
        "Total Pertemuan": totalPertemuan,
        "Persentase (%)": totalPertemuan > 0 ? Math.round((hadir / totalPertemuan) * 100) : 0,
      });
    }
  }

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(cplRows), "Capaian CPL");
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(nilaiRows), "Nilai");
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(presensiRows), "Presensi");
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

  const filename = angkatan ? `laporan-akreditasi-${angkatan.tahun}.xlsx` : "laporan-akreditasi-semua-angkatan.xlsx";

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}

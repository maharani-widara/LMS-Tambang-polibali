import * as XLSX from "xlsx";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getKelasContext } from "@/lib/access";
import { hitungNilaiMahasiswa, huruf } from "@/lib/nilai";

export async function GET(_req: Request, { params }: { params: Promise<{ kelasId: string }> }) {
  const { kelasId } = await params;
  const { canEdit, kelas } = await getKelasContext(kelasId);
  if (!canEdit) return NextResponse.json({ error: "Tidak diizinkan" }, { status: 403 });

  const enrollments = await prisma.kelasEnrollment.findMany({
    where: { kelasId },
    include: { mahasiswa: { include: { angkatan: true } } },
    orderBy: { mahasiswa: { namaLengkap: "asc" } },
  });

  const rows = await Promise.all(
    enrollments.map(async (e) => {
      const n = await hitungNilaiMahasiswa(kelasId, e.mahasiswa.id);
      return {
        NIM: e.mahasiswa.nim,
        Nama: e.mahasiswa.namaLengkap,
        Angkatan: e.mahasiswa.angkatan.tahun,
        "Rata-rata Tugas": n.avgTugas ?? "",
        "Rata-rata Kuis": n.avgKuis ?? "",
        "Nilai Akhir": n.nilaiAkhir ?? "",
        Huruf: huruf(n.nilaiAkhir),
      };
    })
  );

  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Nilai");
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="nilai-${kelas.mataKuliah.kode}.xlsx"`,
    },
  });
}

export type ImportType = "mahasiswa" | "dosen" | "matakuliah" | "cpl";

export const IMPORT_COLUMNS: Record<ImportType, string[]> = {
  mahasiswa: ["NIM", "Nama Lengkap", "Angkatan", "Semester Saat Ini", "Status Aktif", "Email", "No HP"],
  dosen: ["NIP", "Nama Lengkap", "Email", "No HP"],
  matakuliah: ["Kode", "Nama", "SKS", "Semester"],
  cpl: ["Kode", "Deskripsi"],
};

export const IMPORT_EXAMPLE_ROW: Record<ImportType, (string | number)[]> = {
  mahasiswa: ["2326301001", "Budi Santoso", 2026, 1, "Aktif", "", ""],
  dosen: ["199001012020121001", "Dr. Siti Aminah, S.T., M.T.", "", ""],
  matakuliah: ["TBG21522", "Tambang Terbuka", 3, 4],
  cpl: ["CPL-1", "Mampu melaksanakan kegiatan penambangan terbuka batubara secara bertanggung jawab..."],
};

export type ParsedRow = {
  rowNum: number;
  data: Record<string, string>;
  errors: string[];
};

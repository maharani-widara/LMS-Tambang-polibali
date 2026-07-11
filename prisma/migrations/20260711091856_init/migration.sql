-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "angkatan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tahun" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "dosen" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "nip" TEXT NOT NULL,
    "namaLengkap" TEXT NOT NULL,
    "noHp" TEXT,
    "fotoUrl" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "dosen_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "mahasiswa" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "nim" TEXT NOT NULL,
    "namaLengkap" TEXT NOT NULL,
    "angkatanId" TEXT NOT NULL,
    "semesterSaatIni" INTEGER NOT NULL DEFAULT 1,
    "statusAktif" BOOLEAN NOT NULL DEFAULT true,
    "noHp" TEXT,
    "fotoUrl" TEXT,
    "dosenPaId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "mahasiswa_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "mahasiswa_angkatanId_fkey" FOREIGN KEY ("angkatanId") REFERENCES "angkatan" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "mahasiswa_dosenPaId_fkey" FOREIGN KEY ("dosenPaId") REFERENCES "dosen" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "mata_kuliah" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kode" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "sks" INTEGER NOT NULL,
    "semester" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "kelas" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mataKuliahId" TEXT NOT NULL,
    "dosenId" TEXT NOT NULL,
    "tahunAjaran" TEXT NOT NULL,
    "semesterEnum" TEXT NOT NULL,
    "kapasitas" INTEGER NOT NULL DEFAULT 40,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "kelas_mataKuliahId_fkey" FOREIGN KEY ("mataKuliahId") REFERENCES "mata_kuliah" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "kelas_dosenId_fkey" FOREIGN KEY ("dosenId") REFERENCES "dosen" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "kelas_enrollment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kelasId" TEXT NOT NULL,
    "mahasiswaId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "kelas_enrollment_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "kelas_enrollment_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "pertemuan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kelasId" TEXT NOT NULL,
    "nomor" INTEGER NOT NULL,
    "judul" TEXT NOT NULL,
    "tanggal" DATETIME,
    "videoConfLink" TEXT,
    "videoConfLabel" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "pertemuan_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "materi" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "pertemuanId" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "fileUrl" TEXT,
    "fileName" TEXT,
    "wajibDibaca" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "materi_pertemuanId_fkey" FOREIGN KEY ("pertemuanId") REFERENCES "pertemuan" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "materi_progress" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "materiId" TEXT NOT NULL,
    "mahasiswaId" TEXT NOT NULL,
    "dibaca" BOOLEAN NOT NULL DEFAULT false,
    "dibacaAt" DATETIME,
    CONSTRAINT "materi_progress_materiId_fkey" FOREIGN KEY ("materiId") REFERENCES "materi" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "materi_progress_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tugas" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kelasId" TEXT NOT NULL,
    "pertemuanId" TEXT,
    "judul" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "tipe" TEXT NOT NULL DEFAULT 'INDIVIDU',
    "deadline" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "tugas_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "tugas_pertemuanId_fkey" FOREIGN KEY ("pertemuanId") REFERENCES "pertemuan" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "rubrik_kriteria" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tugasId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "skorMaks" INTEGER NOT NULL DEFAULT 100,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "rubrik_kriteria_tugasId_fkey" FOREIGN KEY ("tugasId") REFERENCES "tugas" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "kelompok" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kelasId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "kelompok_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "kelompok_anggota" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kelompokId" TEXT NOT NULL,
    "mahasiswaId" TEXT NOT NULL,
    CONSTRAINT "kelompok_anggota_kelompokId_fkey" FOREIGN KEY ("kelompokId") REFERENCES "kelompok" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "kelompok_anggota_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tugas_submission" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tugasId" TEXT NOT NULL,
    "mahasiswaId" TEXT,
    "kelompokId" TEXT,
    "fileUrl" TEXT,
    "fileName" TEXT,
    "catatan" TEXT,
    "submittedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "terlambat" BOOLEAN NOT NULL DEFAULT false,
    "nilaiAkhir" REAL,
    "feedback" TEXT,
    "dinilaiAt" DATETIME,
    CONSTRAINT "tugas_submission_tugasId_fkey" FOREIGN KEY ("tugasId") REFERENCES "tugas" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "tugas_submission_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "tugas_submission_kelompokId_fkey" FOREIGN KEY ("kelompokId") REFERENCES "kelompok" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "submission_skor_item" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "submissionId" TEXT NOT NULL,
    "rubrikKriteriaId" TEXT NOT NULL,
    "skor" REAL NOT NULL,
    CONSTRAINT "submission_skor_item_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "tugas_submission" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "submission_skor_item_rubrikKriteriaId_fkey" FOREIGN KEY ("rubrikKriteriaId") REFERENCES "rubrik_kriteria" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "soal" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kelasId" TEXT NOT NULL,
    "tipe" TEXT NOT NULL,
    "pertanyaan" TEXT NOT NULL,
    "pilihan" TEXT,
    "jawabanBenar" TEXT,
    "bobot" INTEGER NOT NULL DEFAULT 10,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "soal_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "kuis" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kelasId" TEXT NOT NULL,
    "pertemuanId" TEXT,
    "judul" TEXT NOT NULL,
    "waktuMulai" DATETIME NOT NULL,
    "waktuSelesai" DATETIME NOT NULL,
    "durasiMenit" INTEGER NOT NULL DEFAULT 30,
    "maksPercobaan" INTEGER NOT NULL DEFAULT 1,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "kuis_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "kuis_pertemuanId_fkey" FOREIGN KEY ("pertemuanId") REFERENCES "pertemuan" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "kuis_soal" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kuisId" TEXT NOT NULL,
    "soalId" TEXT NOT NULL,
    "urutan" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "kuis_soal_kuisId_fkey" FOREIGN KEY ("kuisId") REFERENCES "kuis" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "kuis_soal_soalId_fkey" FOREIGN KEY ("soalId") REFERENCES "soal" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "kuis_attempt" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kuisId" TEXT NOT NULL,
    "mahasiswaId" TEXT NOT NULL,
    "percobaanKe" INTEGER NOT NULL DEFAULT 1,
    "mulaiAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "selesaiAt" DATETIME,
    "skor" REAL,
    CONSTRAINT "kuis_attempt_kuisId_fkey" FOREIGN KEY ("kuisId") REFERENCES "kuis" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "kuis_attempt_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "kuis_jawaban" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "attemptId" TEXT NOT NULL,
    "soalId" TEXT NOT NULL,
    "jawabanText" TEXT,
    "benar" BOOLEAN,
    "skor" REAL,
    "dinilaiManual" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "kuis_jawaban_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "kuis_attempt" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "kuis_jawaban_soalId_fkey" FOREIGN KEY ("soalId") REFERENCES "soal" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "presensi" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "pertemuanId" TEXT NOT NULL,
    "mahasiswaId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ALPA',
    "dicatatAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "presensi_pertemuanId_fkey" FOREIGN KEY ("pertemuanId") REFERENCES "pertemuan" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "presensi_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "cpl" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kode" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "cpmk" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kelasId" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "cpmk_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "cpmk_cpl" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cpmkId" TEXT NOT NULL,
    "cplId" TEXT NOT NULL,
    "bobot" REAL NOT NULL DEFAULT 1,
    CONSTRAINT "cpmk_cpl_cpmkId_fkey" FOREIGN KEY ("cpmkId") REFERENCES "cpmk" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "cpmk_cpl_cplId_fkey" FOREIGN KEY ("cplId") REFERENCES "cpl" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tugas_cpmk" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tugasId" TEXT NOT NULL,
    "cpmkId" TEXT NOT NULL,
    "bobot" REAL NOT NULL DEFAULT 1,
    CONSTRAINT "tugas_cpmk_tugasId_fkey" FOREIGN KEY ("tugasId") REFERENCES "tugas" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "tugas_cpmk_cpmkId_fkey" FOREIGN KEY ("cpmkId") REFERENCES "cpmk" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "soal_cpmk" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "soalId" TEXT NOT NULL,
    "cpmkId" TEXT NOT NULL,
    "bobot" REAL NOT NULL DEFAULT 1,
    CONSTRAINT "soal_cpmk_soalId_fkey" FOREIGN KEY ("soalId") REFERENCES "soal" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "soal_cpmk_cpmkId_fkey" FOREIGN KEY ("cpmkId") REFERENCES "cpmk" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "nilai" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kelasId" TEXT NOT NULL,
    "mahasiswaId" TEXT NOT NULL,
    "nilaiAkhir" REAL,
    "huruf" TEXT,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "nilai_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "nilai_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "pengumuman" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kelasId" TEXT,
    "judul" TEXT NOT NULL,
    "isi" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "pengumuman_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "pengumuman_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "kalender_event" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kelasId" TEXT,
    "judul" TEXT NOT NULL,
    "tipe" TEXT NOT NULL DEFAULT 'LAINNYA',
    "tanggalMulai" DATETIME NOT NULL,
    "tanggalSelesai" DATETIME,
    "deskripsi" TEXT,
    "authorId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "kalender_event_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "kalender_event_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "notifikasi" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "pesan" TEXT NOT NULL,
    "tipe" TEXT NOT NULL DEFAULT 'LAINNYA',
    "link" TEXT,
    "dibaca" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "notifikasi_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "forum_thread" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kelasId" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "forum_thread_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "forum_thread_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "forum_post" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "threadId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "isi" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "forum_post_threadId_fkey" FOREIGN KEY ("threadId") REFERENCES "forum_thread" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "forum_post_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "activity_log" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "mahasiswaId" TEXT,
    "tipe" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "activity_log_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "activity_log_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "import_batch" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tipe" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "totalRows" INTEGER NOT NULL DEFAULT 0,
    "successRows" INTEGER NOT NULL DEFAULT 0,
    "errorRows" INTEGER NOT NULL DEFAULT 0,
    "uploadedById" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "import_batch_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "users" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "bimbingan_ta" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mahasiswaId" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "abstraksi" TEXT,
    "dosenPembimbingId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DIAJUKAN',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "bimbingan_ta_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "bimbingan_ta_dosenPembimbingId_fkey" FOREIGN KEY ("dosenPembimbingId") REFERENCES "dosen" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "sesi_bimbingan_ta" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "bimbinganTaId" TEXT NOT NULL,
    "tanggal" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "catatan" TEXT NOT NULL,
    "progres" TEXT,
    "dosenId" TEXT,
    "ttdDosenAt" DATETIME,
    "ttdDosenData" TEXT,
    CONSTRAINT "sesi_bimbingan_ta_bimbinganTaId_fkey" FOREIGN KEY ("bimbinganTaId") REFERENCES "bimbingan_ta" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "sesi_bimbingan_ta_dosenId_fkey" FOREIGN KEY ("dosenId") REFERENCES "dosen" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "bimbingan_pkl" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "mahasiswaId" TEXT NOT NULL,
    "perusahaan" TEXT NOT NULL,
    "lokasi" TEXT NOT NULL,
    "pembimbingLapangan" TEXT,
    "dosenPembimbingId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DIAJUKAN',
    "tanggalMulai" DATETIME,
    "tanggalSelesai" DATETIME,
    "laporanUrl" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "bimbingan_pkl_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "bimbingan_pkl_dosenPembimbingId_fkey" FOREIGN KEY ("dosenPembimbingId") REFERENCES "dosen" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "sesi_bimbingan_pkl" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "bimbinganPklId" TEXT NOT NULL,
    "tanggal" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "catatan" TEXT NOT NULL,
    "dosenId" TEXT,
    "ttdDosenAt" DATETIME,
    "ttdDosenData" TEXT,
    CONSTRAINT "sesi_bimbingan_pkl_bimbinganPklId_fkey" FOREIGN KEY ("bimbinganPklId") REFERENCES "bimbingan_pkl" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "sesi_bimbingan_pkl_dosenId_fkey" FOREIGN KEY ("dosenId") REFERENCES "dosen" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "survei_evaluasi" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "kelasId" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "bukaAt" DATETIME NOT NULL,
    "tutupAt" DATETIME NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "survei_evaluasi_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "survei_pertanyaan" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "surveiId" TEXT NOT NULL,
    "pertanyaan" TEXT NOT NULL,
    "tipe" TEXT NOT NULL DEFAULT 'SKALA',
    "urutan" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "survei_pertanyaan_surveiId_fkey" FOREIGN KEY ("surveiId") REFERENCES "survei_evaluasi" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "survei_jawaban" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "surveiId" TEXT NOT NULL,
    "pertanyaanId" TEXT NOT NULL,
    "jawabanSkala" INTEGER,
    "jawabanTeks" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "survei_jawaban_surveiId_fkey" FOREIGN KEY ("surveiId") REFERENCES "survei_evaluasi" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "survei_jawaban_pertanyaanId_fkey" FOREIGN KEY ("pertanyaanId") REFERENCES "survei_pertanyaan" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "survei_responden" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "surveiId" TEXT NOT NULL,
    "mahasiswaId" TEXT NOT NULL,
    "submittedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "survei_responden_surveiId_fkey" FOREIGN KEY ("surveiId") REFERENCES "survei_evaluasi" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "survei_responden_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "angkatan_tahun_key" ON "angkatan"("tahun");

-- CreateIndex
CREATE UNIQUE INDEX "dosen_userId_key" ON "dosen"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "dosen_nip_key" ON "dosen"("nip");

-- CreateIndex
CREATE UNIQUE INDEX "mahasiswa_userId_key" ON "mahasiswa"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "mahasiswa_nim_key" ON "mahasiswa"("nim");

-- CreateIndex
CREATE UNIQUE INDEX "mata_kuliah_kode_key" ON "mata_kuliah"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "kelas_enrollment_kelasId_mahasiswaId_key" ON "kelas_enrollment"("kelasId", "mahasiswaId");

-- CreateIndex
CREATE UNIQUE INDEX "pertemuan_kelasId_nomor_key" ON "pertemuan"("kelasId", "nomor");

-- CreateIndex
CREATE UNIQUE INDEX "materi_progress_materiId_mahasiswaId_key" ON "materi_progress"("materiId", "mahasiswaId");

-- CreateIndex
CREATE UNIQUE INDEX "kelompok_anggota_kelompokId_mahasiswaId_key" ON "kelompok_anggota"("kelompokId", "mahasiswaId");

-- CreateIndex
CREATE UNIQUE INDEX "submission_skor_item_submissionId_rubrikKriteriaId_key" ON "submission_skor_item"("submissionId", "rubrikKriteriaId");

-- CreateIndex
CREATE UNIQUE INDEX "kuis_soal_kuisId_soalId_key" ON "kuis_soal"("kuisId", "soalId");

-- CreateIndex
CREATE UNIQUE INDEX "kuis_jawaban_attemptId_soalId_key" ON "kuis_jawaban"("attemptId", "soalId");

-- CreateIndex
CREATE UNIQUE INDEX "presensi_pertemuanId_mahasiswaId_key" ON "presensi"("pertemuanId", "mahasiswaId");

-- CreateIndex
CREATE UNIQUE INDEX "cpl_kode_key" ON "cpl"("kode");

-- CreateIndex
CREATE UNIQUE INDEX "cpmk_kelasId_kode_key" ON "cpmk"("kelasId", "kode");

-- CreateIndex
CREATE UNIQUE INDEX "cpmk_cpl_cpmkId_cplId_key" ON "cpmk_cpl"("cpmkId", "cplId");

-- CreateIndex
CREATE UNIQUE INDEX "tugas_cpmk_tugasId_cpmkId_key" ON "tugas_cpmk"("tugasId", "cpmkId");

-- CreateIndex
CREATE UNIQUE INDEX "soal_cpmk_soalId_cpmkId_key" ON "soal_cpmk"("soalId", "cpmkId");

-- CreateIndex
CREATE UNIQUE INDEX "nilai_kelasId_mahasiswaId_key" ON "nilai"("kelasId", "mahasiswaId");

-- CreateIndex
CREATE UNIQUE INDEX "survei_responden_surveiId_mahasiswaId_key" ON "survei_responden"("surveiId", "mahasiswaId");

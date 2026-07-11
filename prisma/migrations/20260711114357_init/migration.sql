-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'KAPRODI', 'DOSEN', 'MAHASISWA');

-- CreateEnum
CREATE TYPE "TipeTugas" AS ENUM ('INDIVIDU', 'KELOMPOK');

-- CreateEnum
CREATE TYPE "TipeSoal" AS ENUM ('PILIHAN_GANDA', 'ESAI');

-- CreateEnum
CREATE TYPE "StatusPresensi" AS ENUM ('HADIR', 'IZIN', 'SAKIT', 'ALPA');

-- CreateEnum
CREATE TYPE "TipeAgenda" AS ENUM ('KULIAH', 'DEADLINE_TUGAS', 'KUIS', 'UTS', 'UAS', 'LIBUR', 'YUDISIUM', 'LAINNYA');

-- CreateEnum
CREATE TYPE "TipeNotifikasi" AS ENUM ('TUGAS_BARU', 'DEADLINE', 'KUIS_DIBUKA', 'NILAI_FEEDBACK', 'PENGUMUMAN', 'JADWAL', 'FORUM', 'BIMBINGAN', 'LAINNYA');

-- CreateEnum
CREATE TYPE "TipeActivity" AS ENUM ('AKSES_MATERI', 'SUBMIT_TUGAS', 'KERJAKAN_KUIS', 'FORUM_POST', 'LOGIN');

-- CreateEnum
CREATE TYPE "StatusBimbingan" AS ENUM ('DIAJUKAN', 'DISETUJUI', 'DITOLAK', 'BERJALAN', 'SELESAI');

-- CreateEnum
CREATE TYPE "TipePertanyaanSurvei" AS ENUM ('SKALA', 'ESAI');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "angkatan" (
    "id" TEXT NOT NULL,
    "tahun" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "angkatan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dosen" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "nip" TEXT NOT NULL,
    "namaLengkap" TEXT NOT NULL,
    "noHp" TEXT,
    "fotoUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dosen_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mahasiswa" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "nim" TEXT NOT NULL,
    "namaLengkap" TEXT NOT NULL,
    "angkatanId" TEXT NOT NULL,
    "semesterSaatIni" INTEGER NOT NULL DEFAULT 1,
    "statusAktif" BOOLEAN NOT NULL DEFAULT true,
    "noHp" TEXT,
    "fotoUrl" TEXT,
    "dosenPaId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mahasiswa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mata_kuliah" (
    "id" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "sks" INTEGER NOT NULL,
    "semester" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mata_kuliah_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kelas" (
    "id" TEXT NOT NULL,
    "mataKuliahId" TEXT NOT NULL,
    "dosenId" TEXT NOT NULL,
    "tahunAjaran" TEXT NOT NULL,
    "semesterEnum" TEXT NOT NULL,
    "kapasitas" INTEGER NOT NULL DEFAULT 40,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kelas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kelas_enrollment" (
    "id" TEXT NOT NULL,
    "kelasId" TEXT NOT NULL,
    "mahasiswaId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kelas_enrollment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pertemuan" (
    "id" TEXT NOT NULL,
    "kelasId" TEXT NOT NULL,
    "nomor" INTEGER NOT NULL,
    "judul" TEXT NOT NULL,
    "tanggal" TIMESTAMP(3),
    "videoConfLink" TEXT,
    "videoConfLabel" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pertemuan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "materi" (
    "id" TEXT NOT NULL,
    "pertemuanId" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "fileUrl" TEXT,
    "fileName" TEXT,
    "wajibDibaca" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "materi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "materi_progress" (
    "id" TEXT NOT NULL,
    "materiId" TEXT NOT NULL,
    "mahasiswaId" TEXT NOT NULL,
    "dibaca" BOOLEAN NOT NULL DEFAULT false,
    "dibacaAt" TIMESTAMP(3),

    CONSTRAINT "materi_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tugas" (
    "id" TEXT NOT NULL,
    "kelasId" TEXT NOT NULL,
    "pertemuanId" TEXT,
    "judul" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "tipe" "TipeTugas" NOT NULL DEFAULT 'INDIVIDU',
    "deadline" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tugas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rubrik_kriteria" (
    "id" TEXT NOT NULL,
    "tugasId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "skorMaks" INTEGER NOT NULL DEFAULT 100,
    "urutan" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "rubrik_kriteria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kelompok" (
    "id" TEXT NOT NULL,
    "kelasId" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kelompok_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kelompok_anggota" (
    "id" TEXT NOT NULL,
    "kelompokId" TEXT NOT NULL,
    "mahasiswaId" TEXT NOT NULL,

    CONSTRAINT "kelompok_anggota_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tugas_submission" (
    "id" TEXT NOT NULL,
    "tugasId" TEXT NOT NULL,
    "mahasiswaId" TEXT,
    "kelompokId" TEXT,
    "fileUrl" TEXT,
    "fileName" TEXT,
    "catatan" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "terlambat" BOOLEAN NOT NULL DEFAULT false,
    "nilaiAkhir" DOUBLE PRECISION,
    "feedback" TEXT,
    "dinilaiAt" TIMESTAMP(3),

    CONSTRAINT "tugas_submission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "submission_skor_item" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "rubrikKriteriaId" TEXT NOT NULL,
    "skor" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "submission_skor_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "soal" (
    "id" TEXT NOT NULL,
    "kelasId" TEXT NOT NULL,
    "tipe" "TipeSoal" NOT NULL,
    "pertanyaan" TEXT NOT NULL,
    "pilihan" TEXT,
    "jawabanBenar" TEXT,
    "bobot" INTEGER NOT NULL DEFAULT 10,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "soal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kuis" (
    "id" TEXT NOT NULL,
    "kelasId" TEXT NOT NULL,
    "pertemuanId" TEXT,
    "judul" TEXT NOT NULL,
    "waktuMulai" TIMESTAMP(3) NOT NULL,
    "waktuSelesai" TIMESTAMP(3) NOT NULL,
    "durasiMenit" INTEGER NOT NULL DEFAULT 30,
    "maksPercobaan" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kuis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kuis_soal" (
    "id" TEXT NOT NULL,
    "kuisId" TEXT NOT NULL,
    "soalId" TEXT NOT NULL,
    "urutan" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "kuis_soal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kuis_attempt" (
    "id" TEXT NOT NULL,
    "kuisId" TEXT NOT NULL,
    "mahasiswaId" TEXT NOT NULL,
    "percobaanKe" INTEGER NOT NULL DEFAULT 1,
    "mulaiAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "selesaiAt" TIMESTAMP(3),
    "skor" DOUBLE PRECISION,

    CONSTRAINT "kuis_attempt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kuis_jawaban" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "soalId" TEXT NOT NULL,
    "jawabanText" TEXT,
    "benar" BOOLEAN,
    "skor" DOUBLE PRECISION,
    "dinilaiManual" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "kuis_jawaban_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "presensi" (
    "id" TEXT NOT NULL,
    "pertemuanId" TEXT NOT NULL,
    "mahasiswaId" TEXT NOT NULL,
    "status" "StatusPresensi" NOT NULL DEFAULT 'ALPA',
    "dicatatAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "presensi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cpl" (
    "id" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cpl_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cpmk" (
    "id" TEXT NOT NULL,
    "kelasId" TEXT NOT NULL,
    "kode" TEXT NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cpmk_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cpmk_cpl" (
    "id" TEXT NOT NULL,
    "cpmkId" TEXT NOT NULL,
    "cplId" TEXT NOT NULL,
    "bobot" DOUBLE PRECISION NOT NULL DEFAULT 1,

    CONSTRAINT "cpmk_cpl_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tugas_cpmk" (
    "id" TEXT NOT NULL,
    "tugasId" TEXT NOT NULL,
    "cpmkId" TEXT NOT NULL,
    "bobot" DOUBLE PRECISION NOT NULL DEFAULT 1,

    CONSTRAINT "tugas_cpmk_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "soal_cpmk" (
    "id" TEXT NOT NULL,
    "soalId" TEXT NOT NULL,
    "cpmkId" TEXT NOT NULL,
    "bobot" DOUBLE PRECISION NOT NULL DEFAULT 1,

    CONSTRAINT "soal_cpmk_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nilai" (
    "id" TEXT NOT NULL,
    "kelasId" TEXT NOT NULL,
    "mahasiswaId" TEXT NOT NULL,
    "nilaiAkhir" DOUBLE PRECISION,
    "huruf" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "nilai_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pengumuman" (
    "id" TEXT NOT NULL,
    "kelasId" TEXT,
    "judul" TEXT NOT NULL,
    "isi" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pengumuman_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kalender_event" (
    "id" TEXT NOT NULL,
    "kelasId" TEXT,
    "judul" TEXT NOT NULL,
    "tipe" "TipeAgenda" NOT NULL DEFAULT 'LAINNYA',
    "tanggalMulai" TIMESTAMP(3) NOT NULL,
    "tanggalSelesai" TIMESTAMP(3),
    "deskripsi" TEXT,
    "authorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kalender_event_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifikasi" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "pesan" TEXT NOT NULL,
    "tipe" "TipeNotifikasi" NOT NULL DEFAULT 'LAINNYA',
    "link" TEXT,
    "dibaca" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifikasi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forum_thread" (
    "id" TEXT NOT NULL,
    "kelasId" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "forum_thread_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "forum_post" (
    "id" TEXT NOT NULL,
    "threadId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "isi" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "forum_post_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "activity_log" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mahasiswaId" TEXT,
    "kelasId" TEXT,
    "tipe" "TipeActivity" NOT NULL,
    "deskripsi" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "activity_log_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "import_batch" (
    "id" TEXT NOT NULL,
    "tipe" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "totalRows" INTEGER NOT NULL DEFAULT 0,
    "successRows" INTEGER NOT NULL DEFAULT 0,
    "errorRows" INTEGER NOT NULL DEFAULT 0,
    "uploadedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "import_batch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bimbingan_ta" (
    "id" TEXT NOT NULL,
    "mahasiswaId" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "abstraksi" TEXT,
    "dosenPembimbingId" TEXT,
    "status" "StatusBimbingan" NOT NULL DEFAULT 'DIAJUKAN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bimbingan_ta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sesi_bimbingan_ta" (
    "id" TEXT NOT NULL,
    "bimbinganTaId" TEXT NOT NULL,
    "tanggal" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "catatan" TEXT NOT NULL,
    "progres" TEXT,
    "dosenId" TEXT,
    "ttdDosenAt" TIMESTAMP(3),
    "ttdDosenData" TEXT,

    CONSTRAINT "sesi_bimbingan_ta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bimbingan_pkl" (
    "id" TEXT NOT NULL,
    "mahasiswaId" TEXT NOT NULL,
    "perusahaan" TEXT NOT NULL,
    "lokasi" TEXT NOT NULL,
    "pembimbingLapangan" TEXT,
    "dosenPembimbingId" TEXT,
    "status" "StatusBimbingan" NOT NULL DEFAULT 'DIAJUKAN',
    "tanggalMulai" TIMESTAMP(3),
    "tanggalSelesai" TIMESTAMP(3),
    "laporanUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bimbingan_pkl_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sesi_bimbingan_pkl" (
    "id" TEXT NOT NULL,
    "bimbinganPklId" TEXT NOT NULL,
    "tanggal" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "catatan" TEXT NOT NULL,
    "dosenId" TEXT,
    "ttdDosenAt" TIMESTAMP(3),
    "ttdDosenData" TEXT,

    CONSTRAINT "sesi_bimbingan_pkl_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "survei_evaluasi" (
    "id" TEXT NOT NULL,
    "kelasId" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "bukaAt" TIMESTAMP(3) NOT NULL,
    "tutupAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "survei_evaluasi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "survei_pertanyaan" (
    "id" TEXT NOT NULL,
    "surveiId" TEXT NOT NULL,
    "pertanyaan" TEXT NOT NULL,
    "tipe" "TipePertanyaanSurvei" NOT NULL DEFAULT 'SKALA',
    "urutan" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "survei_pertanyaan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "survei_jawaban" (
    "id" TEXT NOT NULL,
    "surveiId" TEXT NOT NULL,
    "pertanyaanId" TEXT NOT NULL,
    "jawabanSkala" INTEGER,
    "jawabanTeks" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "survei_jawaban_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "survei_responden" (
    "id" TEXT NOT NULL,
    "surveiId" TEXT NOT NULL,
    "mahasiswaId" TEXT NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "survei_responden_pkey" PRIMARY KEY ("id")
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

-- AddForeignKey
ALTER TABLE "dosen" ADD CONSTRAINT "dosen_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mahasiswa" ADD CONSTRAINT "mahasiswa_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mahasiswa" ADD CONSTRAINT "mahasiswa_angkatanId_fkey" FOREIGN KEY ("angkatanId") REFERENCES "angkatan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mahasiswa" ADD CONSTRAINT "mahasiswa_dosenPaId_fkey" FOREIGN KEY ("dosenPaId") REFERENCES "dosen"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kelas" ADD CONSTRAINT "kelas_mataKuliahId_fkey" FOREIGN KEY ("mataKuliahId") REFERENCES "mata_kuliah"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kelas" ADD CONSTRAINT "kelas_dosenId_fkey" FOREIGN KEY ("dosenId") REFERENCES "dosen"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kelas_enrollment" ADD CONSTRAINT "kelas_enrollment_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kelas_enrollment" ADD CONSTRAINT "kelas_enrollment_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pertemuan" ADD CONSTRAINT "pertemuan_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materi" ADD CONSTRAINT "materi_pertemuanId_fkey" FOREIGN KEY ("pertemuanId") REFERENCES "pertemuan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materi_progress" ADD CONSTRAINT "materi_progress_materiId_fkey" FOREIGN KEY ("materiId") REFERENCES "materi"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materi_progress" ADD CONSTRAINT "materi_progress_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tugas" ADD CONSTRAINT "tugas_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tugas" ADD CONSTRAINT "tugas_pertemuanId_fkey" FOREIGN KEY ("pertemuanId") REFERENCES "pertemuan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rubrik_kriteria" ADD CONSTRAINT "rubrik_kriteria_tugasId_fkey" FOREIGN KEY ("tugasId") REFERENCES "tugas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kelompok" ADD CONSTRAINT "kelompok_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kelompok_anggota" ADD CONSTRAINT "kelompok_anggota_kelompokId_fkey" FOREIGN KEY ("kelompokId") REFERENCES "kelompok"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kelompok_anggota" ADD CONSTRAINT "kelompok_anggota_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tugas_submission" ADD CONSTRAINT "tugas_submission_tugasId_fkey" FOREIGN KEY ("tugasId") REFERENCES "tugas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tugas_submission" ADD CONSTRAINT "tugas_submission_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tugas_submission" ADD CONSTRAINT "tugas_submission_kelompokId_fkey" FOREIGN KEY ("kelompokId") REFERENCES "kelompok"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "submission_skor_item" ADD CONSTRAINT "submission_skor_item_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "tugas_submission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "submission_skor_item" ADD CONSTRAINT "submission_skor_item_rubrikKriteriaId_fkey" FOREIGN KEY ("rubrikKriteriaId") REFERENCES "rubrik_kriteria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "soal" ADD CONSTRAINT "soal_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kuis" ADD CONSTRAINT "kuis_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kuis" ADD CONSTRAINT "kuis_pertemuanId_fkey" FOREIGN KEY ("pertemuanId") REFERENCES "pertemuan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kuis_soal" ADD CONSTRAINT "kuis_soal_kuisId_fkey" FOREIGN KEY ("kuisId") REFERENCES "kuis"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kuis_soal" ADD CONSTRAINT "kuis_soal_soalId_fkey" FOREIGN KEY ("soalId") REFERENCES "soal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kuis_attempt" ADD CONSTRAINT "kuis_attempt_kuisId_fkey" FOREIGN KEY ("kuisId") REFERENCES "kuis"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kuis_attempt" ADD CONSTRAINT "kuis_attempt_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kuis_jawaban" ADD CONSTRAINT "kuis_jawaban_attemptId_fkey" FOREIGN KEY ("attemptId") REFERENCES "kuis_attempt"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kuis_jawaban" ADD CONSTRAINT "kuis_jawaban_soalId_fkey" FOREIGN KEY ("soalId") REFERENCES "soal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "presensi" ADD CONSTRAINT "presensi_pertemuanId_fkey" FOREIGN KEY ("pertemuanId") REFERENCES "pertemuan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "presensi" ADD CONSTRAINT "presensi_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cpmk" ADD CONSTRAINT "cpmk_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cpmk_cpl" ADD CONSTRAINT "cpmk_cpl_cpmkId_fkey" FOREIGN KEY ("cpmkId") REFERENCES "cpmk"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cpmk_cpl" ADD CONSTRAINT "cpmk_cpl_cplId_fkey" FOREIGN KEY ("cplId") REFERENCES "cpl"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tugas_cpmk" ADD CONSTRAINT "tugas_cpmk_tugasId_fkey" FOREIGN KEY ("tugasId") REFERENCES "tugas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tugas_cpmk" ADD CONSTRAINT "tugas_cpmk_cpmkId_fkey" FOREIGN KEY ("cpmkId") REFERENCES "cpmk"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "soal_cpmk" ADD CONSTRAINT "soal_cpmk_soalId_fkey" FOREIGN KEY ("soalId") REFERENCES "soal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "soal_cpmk" ADD CONSTRAINT "soal_cpmk_cpmkId_fkey" FOREIGN KEY ("cpmkId") REFERENCES "cpmk"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nilai" ADD CONSTRAINT "nilai_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nilai" ADD CONSTRAINT "nilai_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pengumuman" ADD CONSTRAINT "pengumuman_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pengumuman" ADD CONSTRAINT "pengumuman_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kalender_event" ADD CONSTRAINT "kalender_event_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kalender_event" ADD CONSTRAINT "kalender_event_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifikasi" ADD CONSTRAINT "notifikasi_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_thread" ADD CONSTRAINT "forum_thread_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_thread" ADD CONSTRAINT "forum_thread_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_post" ADD CONSTRAINT "forum_post_threadId_fkey" FOREIGN KEY ("threadId") REFERENCES "forum_thread"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_post" ADD CONSTRAINT "forum_post_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "activity_log" ADD CONSTRAINT "activity_log_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "activity_log" ADD CONSTRAINT "activity_log_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "activity_log" ADD CONSTRAINT "activity_log_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "import_batch" ADD CONSTRAINT "import_batch_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bimbingan_ta" ADD CONSTRAINT "bimbingan_ta_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bimbingan_ta" ADD CONSTRAINT "bimbingan_ta_dosenPembimbingId_fkey" FOREIGN KEY ("dosenPembimbingId") REFERENCES "dosen"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesi_bimbingan_ta" ADD CONSTRAINT "sesi_bimbingan_ta_bimbinganTaId_fkey" FOREIGN KEY ("bimbinganTaId") REFERENCES "bimbingan_ta"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesi_bimbingan_ta" ADD CONSTRAINT "sesi_bimbingan_ta_dosenId_fkey" FOREIGN KEY ("dosenId") REFERENCES "dosen"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bimbingan_pkl" ADD CONSTRAINT "bimbingan_pkl_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bimbingan_pkl" ADD CONSTRAINT "bimbingan_pkl_dosenPembimbingId_fkey" FOREIGN KEY ("dosenPembimbingId") REFERENCES "dosen"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesi_bimbingan_pkl" ADD CONSTRAINT "sesi_bimbingan_pkl_bimbinganPklId_fkey" FOREIGN KEY ("bimbinganPklId") REFERENCES "bimbingan_pkl"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesi_bimbingan_pkl" ADD CONSTRAINT "sesi_bimbingan_pkl_dosenId_fkey" FOREIGN KEY ("dosenId") REFERENCES "dosen"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "survei_evaluasi" ADD CONSTRAINT "survei_evaluasi_kelasId_fkey" FOREIGN KEY ("kelasId") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "survei_pertanyaan" ADD CONSTRAINT "survei_pertanyaan_surveiId_fkey" FOREIGN KEY ("surveiId") REFERENCES "survei_evaluasi"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "survei_jawaban" ADD CONSTRAINT "survei_jawaban_surveiId_fkey" FOREIGN KEY ("surveiId") REFERENCES "survei_evaluasi"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "survei_jawaban" ADD CONSTRAINT "survei_jawaban_pertanyaanId_fkey" FOREIGN KEY ("pertanyaanId") REFERENCES "survei_pertanyaan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "survei_responden" ADD CONSTRAINT "survei_responden_surveiId_fkey" FOREIGN KEY ("surveiId") REFERENCES "survei_evaluasi"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "survei_responden" ADD CONSTRAINT "survei_responden_mahasiswaId_fkey" FOREIGN KEY ("mahasiswaId") REFERENCES "mahasiswa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

async function main() {
  // Idempotency guard: only seed when the database is empty. This makes it safe
  // to run `prisma db seed` on every Vercel deploy (see the `vercel-build`
  // script) — the very first deploy against a fresh database creates the demo
  // accounts and sample data, and every deploy afterwards is a no-op cheap
  // count query. If you ever want to re-seed, empty the database first.
  const existingUsers = await prisma.user.count();
  if (existingUsers > 0) {
    console.log(
      `Database sudah berisi ${existingUsers} user — melewati seed (tidak menimpa data yang ada).`,
    );
    return;
  }

  console.log("Seeding StrataLMS...");

  const hashAdmin = await bcrypt.hash("admin123", 10);
  const hashKaprodi = await bcrypt.hash("kaprodi123", 10);
  const hashDosen = await bcrypt.hash("dosen123", 10);
  const hashMhs = await bcrypt.hash("mahasiswa123", 10);

  // --- Angkatan ---
  const angkatan2023 = await prisma.angkatan.upsert({
    where: { tahun: 2023 },
    update: {},
    create: { tahun: 2023, label: "Angkatan 2023" },
  });
  const angkatan2024 = await prisma.angkatan.upsert({
    where: { tahun: 2024 },
    update: {},
    create: { tahun: 2024, label: "Angkatan 2024" },
  });
  const angkatan2025 = await prisma.angkatan.upsert({
    where: { tahun: 2025 },
    update: {},
    create: { tahun: 2025, label: "Angkatan 2025" },
  });

  // --- Admin & Kaprodi ---
  await prisma.user.upsert({
    where: { email: "admin@polibali.ac.id" },
    update: {},
    create: { email: "admin@polibali.ac.id", passwordHash: hashAdmin, role: "ADMIN" },
  });

  await prisma.user.upsert({
    where: { email: "kaprodi@polibali.ac.id" },
    update: {},
    create: { email: "kaprodi@polibali.ac.id", passwordHash: hashKaprodi, role: "KAPRODI" },
  });

  // --- Dosen ---
  const dosenData = [
    { nip: "198203102010122001", nama: "Rani Kusumawardhani, S.T., M.T.", email: "rani@polibali.ac.id" },
    { nip: "197911052009121002", nama: "Bambang Hariyadi, S.T., M.Eng.", email: "bambang@polibali.ac.id" },
    { nip: "198507172012122003", nama: "Dewi Lestari, S.T., M.T.", email: "dewi.dosen@polibali.ac.id" },
  ];
  const dosenList = [];
  for (const d of dosenData) {
    const user = await prisma.user.upsert({
      where: { email: d.email },
      update: {},
      create: { email: d.email, passwordHash: hashDosen, role: "DOSEN" },
    });
    const dosen = await prisma.dosen.upsert({
      where: { nip: d.nip },
      update: {},
      create: { userId: user.id, nip: d.nip, namaLengkap: d.nama },
    });
    dosenList.push(dosen);
  }
  const [dosenRani, dosenBambang, dosenDewi] = dosenList;

  // --- Mahasiswa ---
  const mahasiswaData = [
    { nim: "2310301001", nama: "Ahmad Fauzan", angkatan: angkatan2023, semester: 4 },
    { nim: "2310301002", nama: "Siti Nur Halimah", angkatan: angkatan2023, semester: 4 },
    { nim: "2310301003", nama: "Rendra Pratama", angkatan: angkatan2023, semester: 4 },
    { nim: "2310301004", nama: "Dewi Anggraini", angkatan: angkatan2023, semester: 4 },
    { nim: "2310301005", nama: "Muhammad Rizky", angkatan: angkatan2023, semester: 4 },
    { nim: "2310301006", nama: "Putri Ramadhani", angkatan: angkatan2023, semester: 4 },
    { nim: "2410301001", nama: "Yusuf Ibrahim", angkatan: angkatan2024, semester: 2 },
    { nim: "2410301002", nama: "Nadia Salsabila", angkatan: angkatan2024, semester: 2 },
    { nim: "2510301001", nama: "Fajar Nugroho", angkatan: angkatan2025, semester: 1 },
  ];
  const mahasiswaList = [];
  for (const m of mahasiswaData) {
    const email = `${m.nim}@student.polibali.ac.id`;
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: { email, passwordHash: hashMhs, role: "MAHASISWA" },
    });
    const mahasiswa = await prisma.mahasiswa.upsert({
      where: { nim: m.nim },
      update: {},
      create: {
        userId: user.id,
        nim: m.nim,
        namaLengkap: m.nama,
        angkatanId: m.angkatan.id,
        semesterSaatIni: m.semester,
        dosenPaId: dosenRani.id,
      },
    });
    mahasiswaList.push(mahasiswa);
  }

  // --- Mata Kuliah & Kelas ---
  const mkTambangTerbuka = await prisma.mataKuliah.upsert({
    where: { kode: "TBG21522" },
    update: {},
    create: { kode: "TBG21522", nama: "Tambang Terbuka", sks: 3, semester: 4 },
  });
  const mkStockpile = await prisma.mataKuliah.upsert({
    where: { kode: "TBG43332" },
    update: {},
    create: { kode: "TBG43332", nama: "Teknik Penanganan Batubara & Stockpile", sks: 2, semester: 5 },
  });
  const mkAirAsam = await prisma.mataKuliah.upsert({
    where: { kode: "TBG31212" },
    update: {},
    create: { kode: "TBG31212", nama: "Air Asam Tambang", sks: 3, semester: 3 },
  });

  async function ensureKelas(mataKuliahId: string, dosenId: string) {
    const existing = await prisma.kelas.findFirst({ where: { mataKuliahId, dosenId } });
    if (existing) return existing;
    return prisma.kelas.create({
      data: {
        mataKuliahId,
        dosenId,
        tahunAjaran: "2026/2027",
        semesterEnum: "Ganjil",
        pertemuan: {
          create: Array.from({ length: 14 }, (_, i) => ({ nomor: i + 1, judul: `Pertemuan ${i + 1}` })),
        },
      },
    });
  }

  const kelasTambangTerbuka = await ensureKelas(mkTambangTerbuka.id, dosenRani.id);
  const kelasStockpile = await ensureKelas(mkStockpile.id, dosenBambang.id);
  const kelasAirAsam = await ensureKelas(mkAirAsam.id, dosenDewi.id);

  const meetingTitles = [
    "Pengantar Tambang Terbuka", "Klasifikasi Metode Tambang", "Perencanaan Jenjang",
    "Geometri Lereng", "Sistem Penyaliran Tambang", "Pemboran & Peledakan",
    "Alat Muat & Angkut", "Perhitungan Produktivitas", "Reklamasi Lahan Bekas Tambang",
    "Studi Kasus 1", "K3 Pertambangan", "Manajemen Lingkungan", "Studi Kasus 2", "Review & Evaluasi",
  ];
  const pertemuanTambangTerbuka = await prisma.pertemuan.findMany({
    where: { kelasId: kelasTambangTerbuka.id },
    orderBy: { nomor: "asc" },
  });
  for (let i = 0; i < pertemuanTambangTerbuka.length; i++) {
    await prisma.pertemuan.update({
      where: { id: pertemuanTambangTerbuka[i].id },
      data: { judul: meetingTitles[i] ?? `Pertemuan ${i + 1}` },
    });
  }

  // --- Enroll angkatan 2023 mahasiswa into semua kelas ---
  const angkatan2023Mahasiswa = mahasiswaList.filter((m) => m.angkatanId === angkatan2023.id);
  for (const kelas of [kelasTambangTerbuka, kelasStockpile, kelasAirAsam]) {
    for (const m of angkatan2023Mahasiswa) {
      await prisma.kelasEnrollment.upsert({
        where: { kelasId_mahasiswaId: { kelasId: kelas.id, mahasiswaId: m.id } },
        update: {},
        create: { kelasId: kelas.id, mahasiswaId: m.id },
      });
    }
  }

  // --- Materi sample ---
  const pertemuan1 = pertemuanTambangTerbuka[0];
  const existingMateri = await prisma.materi.findFirst({ where: { pertemuanId: pertemuan1.id } });
  if (!existingMateri) {
    await prisma.materi.create({
      data: {
        pertemuanId: pertemuan1.id,
        judul: "Slide Pengantar Tambang Terbuka",
        wajibDibaca: true,
      },
    });
  }

  // --- Tugas sample ---
  const existingTugas = await prisma.tugas.findFirst({ where: { kelasId: kelasTambangTerbuka.id } });
  if (!existingTugas) {
    await prisma.tugas.create({
      data: {
        kelasId: kelasTambangTerbuka.id,
        pertemuanId: pertemuan1.id,
        judul: "Laporan Praktikum Geometri Lereng",
        deskripsi: "Susun laporan analisis geometri lereng tambang berdasarkan data yang diberikan di kelas.",
        tipe: "INDIVIDU",
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        rubrik: {
          create: [
            { nama: "Ketepatan analisis", skorMaks: 50, urutan: 0 },
            { nama: "Kelengkapan laporan", skorMaks: 30, urutan: 1 },
            { nama: "Kerapian penulisan", skorMaks: 20, urutan: 2 },
          ],
        },
      },
    });
  }
  const tugasGeometri = await prisma.tugas.findFirstOrThrow({
    where: { kelasId: kelasTambangTerbuka.id, judul: "Laporan Praktikum Geometri Lereng" },
  });

  // --- Bank soal & kuis sample ---
  const existingSoal = await prisma.soal.findFirst({ where: { kelasId: kelasTambangTerbuka.id } });
  if (!existingSoal) {
    const soal1 = await prisma.soal.create({
      data: {
        kelasId: kelasTambangTerbuka.id,
        tipe: "PILIHAN_GANDA",
        pertanyaan: "Apa metode penambangan yang digunakan untuk endapan dekat permukaan?",
        pilihan: JSON.stringify(["Tambang bawah tanah", "Tambang terbuka", "Tambang semprot", "Tambang dalam"]),
        jawabanBenar: "1",
        bobot: 10,
      },
    });
    const soal2 = await prisma.soal.create({
      data: {
        kelasId: kelasTambangTerbuka.id,
        tipe: "ESAI",
        pertanyaan: "Jelaskan pentingnya sistem penyaliran tambang pada operasi tambang terbuka.",
        bobot: 20,
      },
    });

    await prisma.kuis.create({
      data: {
        kelasId: kelasTambangTerbuka.id,
        pertemuanId: pertemuan1.id,
        judul: "Kuis Pertemuan 1",
        waktuMulai: new Date(Date.now() - 24 * 60 * 60 * 1000),
        waktuSelesai: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000),
        durasiMenit: 30,
        maksPercobaan: 2,
        soal: { create: [{ soalId: soal1.id, urutan: 0 }, { soalId: soal2.id, urutan: 1 }] },
      },
    });
  }
  const soalMetode = await prisma.soal.findFirstOrThrow({
    where: { kelasId: kelasTambangTerbuka.id, tipe: "PILIHAN_GANDA" },
  });

  // --- CPL prodi & pemetaan CPMK sample ---
  const cplList = [
    { kode: "CPL-1", deskripsi: "Menguasai konsep dasar perencanaan tambang" },
    { kode: "CPL-3", deskripsi: "Mampu menganalisis geometri & stabilitas lereng" },
    { kode: "CPL-5", deskripsi: "Menerapkan prinsip K3 pertambangan" },
  ];
  for (const c of cplList) {
    await prisma.cpl.upsert({ where: { kode: c.kode }, update: {}, create: c });
  }
  const cpl1 = await prisma.cpl.findUniqueOrThrow({ where: { kode: "CPL-1" } });
  const cpl3 = await prisma.cpl.findUniqueOrThrow({ where: { kode: "CPL-3" } });

  const existingCpmk = await prisma.cpmk.findFirst({ where: { kelasId: kelasTambangTerbuka.id } });
  if (!existingCpmk) {
    await prisma.cpmk.create({
      data: {
        kelasId: kelasTambangTerbuka.id,
        kode: "CPMK-1",
        deskripsi: "Mampu menghitung dan menganalisis geometri lereng tambang terbuka",
        cplMap: { create: [{ cplId: cpl3.id, bobot: 1 }] },
        tugasMap: { create: [{ tugasId: tugasGeometri.id, bobot: 1 }] },
        soalMap: { create: [{ soalId: soalMetode.id, bobot: 1 }] },
      },
    });
    await prisma.cpmk.create({
      data: {
        kelasId: kelasTambangTerbuka.id,
        kode: "CPMK-2",
        deskripsi: "Memahami dasar-dasar perencanaan tambang terbuka",
        cplMap: { create: [{ cplId: cpl1.id, bobot: 1 }] },
        soalMap: { create: [{ soalId: soalMetode.id, bobot: 1 }] },
      },
    });
  }

  // --- Contoh submission & kuis attempt yang sudah dinilai, agar dashboard CPL terisi ---
  const ahmad = mahasiswaList.find((m) => m.nim === "2310301001");
  if (ahmad) {
    const existingSubmission = await prisma.tugasSubmission.findFirst({
      where: { tugasId: tugasGeometri.id, mahasiswaId: ahmad.id },
    });
    if (!existingSubmission) {
      await prisma.tugasSubmission.create({
        data: {
          tugasId: tugasGeometri.id,
          mahasiswaId: ahmad.id,
          catatan: "Laporan terlampir.",
          nilaiAkhir: 84,
          feedback: "Analisis sudah tepat, perbaiki kerapian penulisan.",
          dinilaiAt: new Date(),
        },
      });
    }

    const kuisPertemuan1 = await prisma.kuis.findFirst({ where: { kelasId: kelasTambangTerbuka.id } });
    if (kuisPertemuan1) {
      const existingAttempt = await prisma.kuisAttempt.findFirst({
        where: { kuisId: kuisPertemuan1.id, mahasiswaId: ahmad.id },
      });
      if (!existingAttempt) {
        const attempt = await prisma.kuisAttempt.create({
          data: { kuisId: kuisPertemuan1.id, mahasiswaId: ahmad.id, selesaiAt: new Date(), skor: 80 },
        });
        await prisma.kuisJawaban.create({
          data: {
            attemptId: attempt.id,
            soalId: soalMetode.id,
            jawabanText: soalMetode.jawabanBenar ?? "1",
            benar: true,
            skor: soalMetode.bobot,
          },
        });
      }
    }
  }

  // --- Forum diskusi sample ---
  const existingThread = await prisma.forumThread.findFirst({ where: { kelasId: kelasTambangTerbuka.id } });
  if (!existingThread) {
    const dosenRaniUser = await prisma.user.findUniqueOrThrow({ where: { email: "rani@polibali.ac.id" } });
    await prisma.forumThread.create({
      data: {
        kelasId: kelasTambangTerbuka.id,
        judul: "Diskusi: Perbedaan tambang terbuka dan tambang dalam",
        authorId: dosenRaniUser.id,
        posts: {
          create: {
            authorId: dosenRaniUser.id,
            isi: "Silakan diskusikan perbedaan mendasar antara metode tambang terbuka dan tambang dalam beserta contoh penerapannya.",
          },
        },
      },
    });
  }

  // --- Pengumuman sample ---
  const admin = await prisma.user.findUniqueOrThrow({ where: { email: "admin@polibali.ac.id" } });
  const existingPengumuman = await prisma.pengumuman.findFirst({ where: { kelasId: null } });
  if (!existingPengumuman) {
    await prisma.pengumuman.create({
      data: {
        judul: "Selamat Datang di StrataLMS",
        isi: "Platform pembelajaran terpadu Prodi D-III Teknik Pertambangan Politeknik Batulicin resmi digunakan mulai semester ini.",
        authorId: admin.id,
      },
    });
  }

  console.log("Seed selesai.");
  console.log("Login demo:");
  console.log("  Admin    : admin@polibali.ac.id / admin123");
  console.log("  Kaprodi  : kaprodi@polibali.ac.id / kaprodi123");
  console.log("  Dosen    : rani@polibali.ac.id / dosen123");
  console.log("  Mahasiswa: 2310301001@... gunakan NIM 2310301001 / mahasiswa123");
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });

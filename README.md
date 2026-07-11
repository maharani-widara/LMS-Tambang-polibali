# StrataLMS — LMS D-III Teknik Pertambangan

Learning Management System untuk Program Studi D-III Teknik Pertambangan,
Politeknik Batulicin. Dibangun berdasarkan PRD v1.0 dan mengikuti gaya visual
prototipe "StrataLMS" (aksen ochre/amber, sidebar slate geologis, indikator
progres bergaya kolom stratigrafi).

## Stack

- **Next.js 16** (App Router, TypeScript, Server Actions)
- **Prisma 7** + **SQLite** (driver adapter `better-sqlite3`) — mudah di-host
  sendiri tanpa server database terpisah; dapat dipindah ke PostgreSQL dengan
  mengganti datasource provider bila skala bertambah
- **NextAuth.js (Auth.js) v5** — autentikasi berbasis kredensial (email/NIM/NIP
  + kata sandi), sesi JWT, kontrol akses berbasis peran
- **Tailwind CSS v4** — desain token warna/tipografi mengikuti prototipe
- File materi/tugas/foto profil disimpan lokal di `public/uploads/`

## Peran Pengguna

| Peran | Akses |
|---|---|
| Admin | Kelola pengguna, angkatan, mata kuliah, import data massal |
| Kaprodi | Lihat semua kelas & rekap lintas angkatan, kelola agenda/pengumuman umum |
| Dosen | Kelola kelas yang diampu: materi, tugas, kuis, presensi, nilai |
| Mahasiswa | Akses materi, kumpulkan tugas, kerjakan kuis, lihat nilai & progres |

## Menjalankan Secara Lokal

```bash
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Buka http://localhost:3000. `.env` (dibuat otomatis oleh `prisma init` saat
setup awal) berisi `DATABASE_URL` dan `AUTH_SECRET` — pastikan keduanya ada
sebelum menjalankan server:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
# tempel hasilnya sebagai AUTH_SECRET di .env
```

### Akun Demo (setelah `prisma db seed`)

| Peran | Login | Kata Sandi |
|---|---|---|
| Admin | `admin@polibali.ac.id` | `admin123` |
| Kaprodi | `kaprodi@polibali.ac.id` | `kaprodi123` |
| Dosen | `rani@polibali.ac.id` | `dosen123` |
| Mahasiswa | NIM `2310301001` | `mahasiswa123` |

Mahasiswa dapat login menggunakan **email, NIM, atau NIP** sesuai perannya.
Password default hasil import massal/manual: mahasiswa = NIM, dosen = NIP —
sebaiknya diinformasikan ke pengguna untuk mengganti kata sandi mereka.

## Struktur Fitur (mengikuti roadmap PRD)

### Fase 1 — MVP (selesai)
Manajemen mata kuliah & kelas (14 pertemuan default), materi per pertemuan,
tugas individu & kelompok (dengan rubrik & pembentukan kelompok manual/acak),
kuis (bank soal, pilihan ganda auto-grade, esai manual grade), presensi
digital, rekap nilai dasar, profil mahasiswa/dosen, kalender akademik,
notifikasi in-app, pengumuman, import data massal Excel/CSV (dengan
pratinjau & validasi baris), manajemen pengguna & angkatan.

### Fase 2 — selesai
Pemetaan CPMK per kelas ke tugas/soal dengan bobot, rollup capaian CPMK→CPL
otomatis per mahasiswa (`src/lib/cpl.ts`), dashboard capaian CPL untuk
Kaprodi/Admin dengan filter angkatan (halaman "Nilai & CPL"), CRUD CPL prodi
(`/admin/cpl`), forum diskusi asinkron per mata kuliah (tab "Forum"),
integrasi tautan video conference per pertemuan (Zoom/Meet/Teams, tampil di
tab Materi & Kalender Akademik), dan riwayat aktivitas belajar
(`/aktivitas`) yang mencatat akses materi, pengumpulan tugas, pengerjaan
kuis, aktivitas forum, dan login.

> Catatan: capaian CPMK untuk tugas kelompok saat ini hanya dihitung dari
> nilai yang tercatat pada mahasiswa itu sendiri (bukan rata-rata kelompok),
> karena submission tugas kelompok disimpan per kelompok. Ini cukup untuk
> MVP tapi bisa disempurnakan di iterasi berikutnya bila dibutuhkan atribusi
> nilai per anggota kelompok.

### Fase 3 — selesai
Pengajuan & monitoring **Bimbingan Tugas Akhir** dan **PKL** (`/bimbingan`):
mahasiswa mengajukan judul TA / lokasi PKL, Kaprodi menetapkan dosen
pembimbing, dan setiap sesi bimbingan dicatat dosen di **buku bimbingan
digital** lengkap dengan **tanda tangan digital** (digambar langsung di
kanvas, disimpan sebagai gambar per sesi — `src/components/ui/SignaturePad.tsx`).
**Survei evaluasi pembelajaran** anonim per mata kuliah (`/survei`): Admin/
Kaprodi menerbitkan survei dengan pertanyaan skala 1-5 dan esai, mahasiswa
mengisi sekali secara anonim (jawaban tidak terhubung ke identitas
responden), dosen/Kaprodi/Admin melihat hasil agregat saja. **Ekspor laporan
akreditasi** multi-sheet (Capaian CPL, Nilai, Presensi) untuk MONEV/LAM
Teknik (`/api/export/akreditasi`, tombol "Ekspor Laporan Akreditasi" di
halaman Nilai & CPL), dapat difilter per angkatan.

## Struktur Direktori Penting

```
prisma/schema.prisma        Skema database (semua fase)
prisma/seed.ts               Data contoh untuk demo/testing
src/auth.ts                  Konfigurasi NextAuth
src/proxy.ts                  Proteksi rute berbasis sesi (pengganti middleware di Next 16)
src/lib/                     Helper: session, access control, nilai, progres, upload, dll.
src/components/ui/           Komponen desain dasar (Card, Badge, StrataBar, dll.)
src/components/layout/       Sidebar, TopBar, notifikasi
src/app/(app)/               Halaman terproteksi (dashboard, courses, nilai, kalender, dll.)
src/app/login/                Halaman login
src/app/api/                  Route handler (NextAuth, ekspor Excel, template import)
```

## Ekspor Data

- **Nilai per kelas** → Excel (`/nilai/[kelasId]`, tombol "Ekspor Excel")
- **Laporan akreditasi/MONEV** (CPL, nilai, presensi lintas kelas, dapat difilter
  per angkatan) → Excel multi-sheet (`/nilai`, tombol "Ekspor Laporan Akreditasi")
- **Template import** → Excel (`/admin/import`, tombol "Unduh Template")

## Catatan Produksi

- Ganti `DATABASE_URL` ke PostgreSQL bila jumlah pengguna/data bertambah
  signifikan (skema Prisma kompatibel, tinggal ganti `provider` &
  driver adapter).
- File upload saat ini disimpan di filesystem lokal (`public/uploads`) —
  pastikan volume disk persisten saat deploy, atau alihkan ke object storage
  bila dibutuhkan.
- Lakukan backup berkala pada `dev.db` (atau database produksi).
- Paket `xlsx` (SheetJS) memiliki kerawanan yang belum ada perbaikan resmi
  dari pihak upstream (lihat `npm audit`). Fitur ini hanya dapat diakses
  Admin (import data & template) sehingga eksposur terbatas pada pengguna
  tepercaya, namun pertimbangkan mitigasi tambahan (validasi ukuran file,
  sandboxing) bila prodi lain ikut memakai instance yang sama.

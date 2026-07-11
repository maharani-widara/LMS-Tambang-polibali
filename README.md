# StrataLMS — LMS D-III Teknik Pertambangan

Learning Management System untuk Program Studi D-III Teknik Pertambangan,
Politeknik Batulicin. Dibangun berdasarkan PRD v1.0 dan mengikuti gaya visual
prototipe "StrataLMS" (aksen ochre/amber, sidebar slate geologis, indikator
progres bergaya kolom stratigrafi).

## Stack

- **Next.js 16** (App Router, TypeScript, Server Actions)
- **Prisma 7** + **PostgreSQL** (driver adapter `@prisma/adapter-pg`) — jalan di
  Neon, Vercel Postgres, Supabase, atau Postgres mana pun
- **NextAuth.js (Auth.js) v5** — autentikasi berbasis kredensial (email/NIM/NIP
  + kata sandi), sesi JWT, kontrol akses berbasis peran
- **Tailwind CSS v4** — desain token warna/tipografi mengikuti prototipe
- File materi/tugas/foto profil disimpan di **Vercel Blob**
  (`@vercel/blob`) — tidak bergantung pada filesystem lokal, aman untuk
  deployment serverless

## Peran Pengguna

| Peran | Akses |
|---|---|
| Admin | Kelola pengguna, angkatan, mata kuliah, import data massal |
| Kaprodi | Lihat semua kelas & rekap lintas angkatan, kelola agenda/pengumuman umum |
| Dosen | Kelola kelas yang diampu: materi, tugas, kuis, presensi, nilai |
| Mahasiswa | Akses materi, kumpulkan tugas, kerjakan kuis, lihat nilai & progres |

## Menjalankan Secara Lokal

Butuh database PostgreSQL (lokal, Docker, atau Neon/Vercel Postgres gratis
untuk development). Buat `.env` berisi:

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/stratalms"
AUTH_SECRET="$(node -e "console.log(require('crypto').randomBytes(32).toString('base64'))")"
# Opsional untuk mencoba upload file secara lokal (lihat bagian Vercel Blob di bawah):
# BLOB_READ_WRITE_TOKEN="vercel_blob_rw_..."
```

Lalu jalankan:

```bash
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Buka http://localhost:3000.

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

## Deploy ke Vercel

Aplikasi ini siap deploy ke Vercel: `package.json` sudah punya script
`vercel-build` (`prisma generate && prisma migrate deploy && next build`)
yang otomatis dijalankan Vercel — jadi migrasi database ter-apply setiap
kali deploy, tanpa langkah manual tambahan.

**Environment variables yang wajib diisi di Project Settings → Environment Variables:**

| Variabel | Sumber | Keterangan |
|---|---|---|
| `DATABASE_URL` | Otomatis dari integrasi Postgres (lihat di bawah) | Connection string PostgreSQL |
| `AUTH_SECRET` | Generate manual | `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` |
| `BLOB_READ_WRITE_TOKEN` | Otomatis dari integrasi Blob (lihat di bawah) | Untuk upload materi/tugas/foto profil |

### Langkah yang perlu dilakukan sendiri di dashboard Vercel

1. **Buat/hubungkan database Postgres** — buka tab **Storage** pada project
   Vercel, pilih **Create Database** → **Neon** (atau Vercel Postgres/Supabase,
   semua kompatibel karena memakai driver adapter `pg` standar) → ikuti
   wizard-nya. Setelah dibuat, hubungkan ("Connect") ke project ini — Vercel
   otomatis mengisi `DATABASE_URL` di Environment Variables. Pastikan namanya
   persis `DATABASE_URL` (beberapa integrasi memakai nama seperti
   `POSTGRES_URL` — tinggal tambahkan alias `DATABASE_URL` dengan nilai yang
   sama bila perlu).
2. **Buat Blob store untuk upload file** — masih di tab **Storage**, pilih
   **Create Database** → **Blob**, lalu hubungkan ke project ini. Vercel
   otomatis mengisi `BLOB_READ_WRITE_TOKEN`.
3. **Tambahkan `AUTH_SECRET`** — generate nilainya (perintah di tabel atas),
   lalu tambahkan manual sebagai Environment Variable baru.
4. **Redeploy** setelah ketiga variabel di atas terisi, supaya build
   berikutnya memakai konfigurasi lengkap (Deployments → menu **⋯** pada
   deployment terakhir → **Redeploy**).
5. **(Opsional) Hubungkan repo GitHub** untuk auto-deploy setiap `git push` —
   di Project Settings → Git, hubungkan ke repo
   `maharani-widara/LMS-Tambang-polibali`, atau import ulang project lewat
   **Add New → Project → Import Git Repository** bila project belum
   terhubung ke Git sejak awal.

Setelah database & Blob terhubung dan `AUTH_SECRET` terisi, deployment akan
otomatis menjalankan migrasi dan aplikasi siap dipakai — tidak perlu
menjalankan seed di production kecuali Anda memang ingin data contoh (bisa
dijalankan sekali dari mesin lokal dengan `DATABASE_URL` production:
`npx prisma db seed`, atau buat akun pertama secara manual lewat halaman
import data/admin).

## Catatan Produksi

- **Jangan tambahkan environment variable `NEXTAUTH_URL` atau `AUTH_URL` di
  Vercel.** Aplikasi ini memakai `trustHost: true` supaya NextAuth
  mendeteksi domain secara dinamis dari request — kalau salah satu variabel
  itu ter-set (mis. ke `http://localhost:3000` karena kebiasaan dari
  tutorial lama atau ter-copy tanpa sengaja), NextAuth akan memakainya untuk
  membangun URL redirect alih-alih domain asli, yang menyebabkan loop
  redirect tak berujung antara `/login` dan `/dashboard`. `src/proxy.ts`
  sudah dibuat tahan terhadap kasus ini (redirect selalu dibangun dari
  header `Host`/`X-Forwarded-Host` request, bukan dari konfigurasi
  NextAuth), tapi tetap paling aman untuk tidak menambahkan variabel
  tersebut sama sekali.
- **Proteksi rute dibuat satu arah untuk mencegah loop redirect.** Sesi
  diperiksa di dua tempat yang independen: middleware (`src/proxy.ts` lewat
  `req.auth`) dan Server Component (`(app)/layout.tsx` lewat `requireSession()`
  → `auth()`). Kalau kedua lapisan itu sampai berbeda pendapat tentang status
  login (bisa terjadi di produksi karena selisih cookie/secret/host), maka
  redirect *masuk* ke `/dashboard` dari middleware digabung redirect *balik* ke
  `/login` dari layout akan membentuk loop tak berujung — dan browser
  menampilkan `ERR_TOO_MANY_REDIRECTS` di URL mana pun, termasuk `/login`
  sendiri. Karena itu `src/proxy.ts` **tidak pernah** meredirect keluar dari
  `/login` (hanya meredirect request tak terautentikasi *menuju* `/login`),
  sehingga `/login` menjadi rute terminal dan siklus redirect mustahil
  terbentuk apa pun kondisi sesinya. Konsekuensinya: pengguna yang sudah login
  dan membuka `/login` secara manual akan melihat form login (bukan otomatis
  dilempar ke dashboard) — trade-off kecil demi jaminan bebas loop.
- Bila integrasi Postgres Anda menyediakan connection string **pooled**
  (lewat PgBouncer, biasa dipakai Neon/Vercel Postgres secara default) dan
  **unpooled/direct** secara terpisah, pertimbangkan memakai yang direct
  untuk `DATABASE_URL` bila suatu saat `prisma migrate deploy` gagal
  mendapatkan advisory lock saat build — ini keterbatasan umum PgBouncer
  dalam mode transaksi, bukan bug di aplikasi ini.
- Karena file diserahkan ke Vercel Blob, tidak ada lagi ketergantungan pada
  filesystem lokal — aman untuk lingkungan serverless yang stateless.
- Lakukan backup berkala pada database Postgres produksi (Neon/Vercel
  Postgres menyediakan point-in-time recovery bawaan tergantung plan).
- Paket `xlsx` (SheetJS) memiliki kerawanan yang belum ada perbaikan resmi
  dari pihak upstream (lihat `npm audit`). Fitur ini hanya dapat diakses
  Admin (import data & template) sehingga eksposur terbatas pada pengguna
  tepercaya, namun pertimbangkan mitigasi tambahan (validasi ukuran file,
  sandboxing) bila prodi lain ikut memakai instance yang sama.

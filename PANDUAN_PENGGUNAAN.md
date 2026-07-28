# Panduan Penggunaan StrataLMS

Panduan penggunaan **StrataLMS** — Learning Management System Program Studi
D-III Teknik Pertambangan, Politeknik Batulicin. Dokumen ini dipisah per peran:
**Admin**, **Kaprodi**, **Dosen**, dan **Mahasiswa**. Setiap langkah mengacu pada
menu dan tombol yang benar-benar ada di aplikasi.

---

## Daftar Isi

- [Masuk ke Aplikasi (Semua Peran)](#masuk-ke-aplikasi-semua-peran)
- [Navigasi Umum](#navigasi-umum)
- [Panduan Admin](#panduan-admin)
- [Panduan Kaprodi](#panduan-kaprodi)
- [Panduan Dosen](#panduan-dosen)
- [Panduan Mahasiswa](#panduan-mahasiswa)
- [Catatan Kata Sandi & Keamanan](#catatan-kata-sandi--keamanan)

---

## Masuk ke Aplikasi (Semua Peran)

1. Buka alamat aplikasi (mis. `https://lms-tambang-polibali.vercel.app`).
2. Pada halaman **"Masuk ke akun Anda"**, isi:
   - **Email / NIM / NIP** — Anda bisa memakai salah satu:
     - Admin & Kaprodi → **email** (mis. `admin@polibali.ac.id`).
     - Dosen → **email** atau **NIP/NIDN**.
     - Mahasiswa → **email** atau **NIM**.
   - **Kata sandi**.
3. Klik tombol **Masuk**.
4. Bila kombinasi salah, muncul pesan *"Email/NIM/NIP atau kata sandi salah."*

> Setelah berhasil masuk, Anda otomatis diarahkan ke **Dashboard**. Menu yang
> tampil di sisi kiri menyesuaikan peran akun Anda.

---

## Navigasi Umum

Semua halaman memakai **sidebar** di sisi kiri. Menu yang muncul berbeda per peran:

| Menu | Admin | Kaprodi | Dosen | Mahasiswa |
|---|:---:|:---:|:---:|:---:|
| Dashboard | ✓ | ✓ | ✓ | ✓ |
| Mata Kuliah | ✓ | ✓ | ✓ | ✓ |
| Nilai & CPL | ✓ | ✓ | ✓ | ✓ |
| Kalender Akademik | ✓ | ✓ | ✓ | ✓ |
| Pengumuman | ✓ | ✓ | ✓ | ✓ |
| Bimbingan TA & PKL | – | ✓ | ✓ | ✓ |
| Riwayat Aktivitas | ✓ | ✓ | ✓ | ✓ |
| Survei Evaluasi | ✓ | ✓ | ✓ | ✓ |
| Profil Saya | – | – | ✓ | ✓ |
| Pengguna & Angkatan | ✓ | – | – | – |
| Import Data | ✓ | – | – | – |
| Katalog Mata Kuliah | ✓ | – | – | – |
| CPL Prodi | ✓ | ✓ | – | – |

---

## Panduan Admin

Admin bertugas mengelola **data induk**: pengguna (dosen & mahasiswa), angkatan,
mata kuliah/kelas, CPL prodi, serta import data massal.

### 1. Mengelola Angkatan

Angkatan harus dibuat **sebelum** menambahkan mahasiswa (karena setiap mahasiswa
wajib punya angkatan).

1. Buka menu **Pengguna & Angkatan**.
2. Pada bagian **ANGKATAN**, klik tombol **+ Angkatan Baru**.
3. Isi **Tahun** (mis. `2026`), lalu klik **Simpan**.
4. Angkatan baru muncul sebagai badge. Angka dalam kurung menunjukkan jumlah
   mahasiswa pada angkatan tersebut. Klik badge angkatan untuk **memfilter**
   daftar mahasiswa; klik **Reset filter** untuk menampilkan semua.

### 2. Menambah Mahasiswa

#### a. Satu per satu (manual)

1. Buka menu **Pengguna & Angkatan**.
2. Pada bagian **MAHASISWA**, klik **+ Tambah Mahasiswa**.
3. Isi formulir:
   - **NIM** (wajib)
   - **Nama Lengkap** (wajib)
   - **Pilih angkatan** (wajib — dari daftar angkatan yang sudah dibuat)
   - **Semester** (default 1)
   - **Email** (opsional; bila dikosongkan, otomatis
     `NIM@student.polibali.ac.id`)
4. Klik **Simpan**.

> **Kata sandi default mahasiswa = NIM.**

#### b. Import massal (Excel/CSV)

Cocok untuk mendaftarkan satu angkatan sekaligus.

1. Buka menu **Import Data**.
2. Pada panel **Mahasiswa**, klik **Unduh Template** untuk mendapatkan format
   kolom yang benar. Kolom yang dipakai:
   `NIM, Nama Lengkap, Angkatan, Semester Saat Ini, Status Aktif, Email, No HP`.
3. Isi template di Excel, lalu simpan (`.xlsx`, `.xls`, atau `.csv`).
4. Klik **Choose File / pilih berkas**, pilih file Anda, lalu klik
   **Unggah & Pratinjau**.
5. Aplikasi menampilkan **pratinjau** per baris beserta status: jumlah **baris
   valid** dan **baris bermasalah** (baris bermasalah diberi keterangan
   kesalahannya dan ditandai merah).
6. Bila sudah benar, klik **Simpan N Baris Valid**. (Klik **Unggah Ulang** bila
   ingin memperbaiki file dulu.)
7. Muncul notifikasi *"N data berhasil disimpan"*. Klik **Import Lagi** untuk
   mengunggah batch berikutnya.

> Pastikan **Angkatan** pada file sudah ada di sistem (buat dulu di menu
> Pengguna & Angkatan bila belum).

#### c. Mengubah data / menghapus mahasiswa

Pada tabel **MAHASISWA** di menu **Pengguna & Angkatan**, kolom paling kanan
berisi tiga aksi per baris:

- **Ikon pensil (Ubah)** — mengubah Nama Lengkap, Angkatan, Semester Saat Ini,
  dan No HP. Klik **Simpan** untuk menerapkan.
- **Badge Aktif/Nonaktif** — klik untuk beralih status. Mahasiswa **Nonaktif**
  tidak bisa login, tapi seluruh riwayat akademiknya (nilai, presensi,
  submission) **tetap tersimpan**. Ini cara yang disarankan untuk mahasiswa
  yang lulus/keluar/cuti tapi datanya masih ingin diarsipkan.
- **Ikon tempat sampah (Hapus)** — menghapus **permanen** akun beserta seluruh
  riwayat akademiknya (nilai, presensi, submission tugas, hasil kuis, dll).
  Aplikasi akan meminta konfirmasi karena aksi ini **tidak bisa dibatalkan**.
  Gunakan ini hanya untuk data yang memang salah input/duplikat — untuk
  mahasiswa tidak aktif yang riwayatnya masih diperlukan, pakai status
  **Nonaktif**, bukan Hapus.

### 3. Menambah Dosen

#### a. Satu per satu (manual)

1. Buka menu **Pengguna & Angkatan**.
2. Pada bagian **DOSEN**, klik **+ Tambah Dosen**.
3. Isi **NIP/NIDN** (wajib), **Nama Lengkap** (wajib), dan **Email** (opsional;
   default `NIP@polibali.ac.id`).
4. Klik **Simpan**.

> **Kata sandi default dosen = NIP.**

#### b. Import massal

1. Buka menu **Import Data** → panel **Dosen**.
2. Klik **Unduh Template**. Kolom: `NIP, Nama Lengkap, Email, No HP`.
3. Isi, lalu **Unggah & Pratinjau** → **Simpan N Baris Valid** (sama seperti alur
   import mahasiswa).

#### c. Mengubah data / menghapus dosen

Sama seperti tabel mahasiswa, tabel **DOSEN** punya ikon **Ubah** (nama, No HP)
dan **Hapus** (permanen) per baris. Dosen yang **masih mengampu kelas, menjadi
dosen pembimbing akademik, atau membimbing TA/PKL** tidak bisa dihapus — sistem
akan menampilkan pesan agar Anda memindahkan tanggung jawab tersebut ke dosen
lain terlebih dahulu (mis. lewat **Edit Kelas**, lihat bagian 4).

### 4. Menambah Mata Kuliah / Kelas

Di StrataLMS, "mata kuliah" diwujudkan sebagai **Kelas** (satu mata kuliah yang
berjalan pada tahun ajaran & dosen tertentu).

#### a. Membuat kelas satu per satu

1. Buka menu **Mata Kuliah**.
2. Klik tombol **+ Buat Kelas** (kanan atas).
3. Isi formulir **Buat Kelas Baru**:
   - **Kode Mata Kuliah** (mis. `TBG21522`) dan **SKS**
   - **Nama Mata Kuliah** (mis. `Tambang Terbuka`)
   - **Semester (kurikulum)** dan **Jumlah Pertemuan** (default 14)
   - **Tahun Ajaran** (mis. `2026/2027`) dan **Semester Berjalan** (Ganjil/Genap)
   - **Dosen Pengampu** — pilih dari daftar dosen (khusus Admin; dosen yang
     membuat kelas sendiri otomatis jadi pengampu)
4. Klik **Buat Kelas**. Sistem otomatis membuat struktur pertemuan (mis.
   Pertemuan 1–14) dan Anda diarahkan ke halaman detail kelas.

#### b. Import mata kuliah massal

1. Buka **Import Data** → panel **Mata Kuliah**.
2. Klik **Unduh Template**. Kolom: `Kode, Nama, SKS, Semester`.
3. Isi → **Unggah & Pratinjau** → **Simpan N Baris Valid**.

> Import mata kuliah hanya membuat **katalog mata kuliah**. Untuk menjalankan
> kelas (dengan dosen & tahun ajaran), tetap gunakan **+ Buat Kelas**.

#### c. Mengelola katalog Mata Kuliah (ubah/hapus)

1. Buka menu **Katalog Mata Kuliah**.
2. Tabel menampilkan semua mata kuliah beserta jumlah **kelas berjalan** untuk
   masing-masing. Anda bisa **+ Tambah Mata Kuliah** langsung dari sini (tanpa
   harus lewat Buat Kelas), atau klik ikon **pensil** untuk mengubah Kode/Nama/
   SKS/Semester.
3. Klik ikon **tempat sampah** untuk menghapus mata kuliah dari katalog. Bila
   mata kuliah tersebut **masih punya kelas berjalan**, sistem menolak dan
   meminta Anda menghapus kelasnya dulu (lihat bagian d).

#### d. Mengubah / menghapus Kelas yang berjalan

Untuk menghapus kelas contoh/dummy, atau kelas yang salah dibuat:

1. Buka mata kuliahnya lewat menu **Mata Kuliah**, klik kelas yang dimaksud.
2. Di halaman detail kelas, klik **Edit Kelas** untuk mengubah Tahun Ajaran,
   Semester Berjalan, Kapasitas, atau (khusus Admin) memindahkan **Dosen
   Pengampu** ke dosen lain.
3. Klik **Hapus Kelas** untuk menghapus permanen kelas beserta seluruh isinya
   (materi, tugas, kuis, presensi, forum, nilai, peserta, pemetaan CPMK).
   Aplikasi meminta konfirmasi karena aksi ini **tidak bisa dibatalkan** — data
   mata kuliah induknya di katalog **tidak ikut terhapus**, hanya kelasnya.

> Tombol **Hapus Kelas** hanya tampil untuk Admin. Tombol **Edit Kelas** juga
> tersedia untuk dosen pengampu kelas tersebut.

### 5. Status Mahasiswa/Dosen: Nonaktif vs Hapus Permanen

1. Buka **Pengguna & Angkatan**.
2. Pada kolom Status di tabel mahasiswa/dosen, klik badge **Aktif** /
   **Nonaktif** untuk beralih. Akun nonaktif tidak bisa login, namun riwayat
   akademiknya tetap tersimpan — ini pilihan yang tepat untuk mahasiswa/dosen
   yang sudah tidak aktif tapi datanya masih ingin diarsipkan.
3. Untuk menghapus data secara permanen (bukan sekadar menonaktifkan), gunakan
   ikon **Hapus** di baris yang sama — lihat bagian 2c dan 3c di atas untuk
   detail dan peringatannya.

### 6. Mengelola CPL Prodi

#### a. Satu per satu (manual)

1. Buka menu **CPL Prodi**.
2. Klik **+ Tambah CPL**, isi **Kode** (mis. `CPL-1`) dan **Deskripsi**, lalu
   **Simpan**.
3. Untuk mengubah, klik ikon **pensil** pada baris CPL yang dimaksud, ubah
   teksnya, lalu **Simpan**. Untuk menghapus, klik ikon **tempat sampah**
   (pemetaan CPMK ke CPL tersebut di semua kelas ikut terhapus — konfirmasi
   akan mengingatkan ini).

#### b. Import massal

1. Buka menu **Import Data** → panel **CPL Prodi**.
2. Klik **Unduh Template**. Kolom: `Kode, Deskripsi`.
3. Isi, lalu **Unggah & Pratinjau** → **Simpan N Baris Valid**. Meng-upload
   ulang kode CPL yang sudah ada akan **memperbarui** deskripsinya (bukan
   membuat duplikat), sehingga aman dijalankan berkali-kali.

> CPL prodi dipetakan ke CPMK di tiap kelas (dilakukan dosen di tab **CPMK**),
> dan capaiannya dihitung otomatis di menu **Nilai & CPL**.

### 7. Melihat Rekap Nilai & Capaian CPL, serta Ekspor Akreditasi

1. Buka menu **Nilai & CPL**.
2. Bagian atas menampilkan **CAPAIAN CPL** (persentase per butir CPL dengan
   indikator batang). Gunakan badge **Semua / 2024 / 2025 / …** untuk memfilter
   per **angkatan**.
3. Bagian **SEMUA MATA KULIAH** menampilkan daftar kelas — klik salah satu untuk
   melihat rekap nilai per kelas.
4. Untuk mengunduh laporan akreditasi/MONEV, klik **Ekspor Laporan Akreditasi**
   (kanan atas). File Excel berisi beberapa sheet (Capaian CPL, Nilai, Presensi),
   mengikuti filter angkatan yang aktif.

### 8. Fitur Admin Lainnya

- **Kalender Akademik** — Admin dapat menambah agenda, termasuk **Agenda umum
  (semua prodi)** (lihat cara di panduan Dosen bagian Kalender).
- **Pengumuman** — Admin dapat menerbitkan **Pengumuman umum (semua prodi)**.
- **Survei Evaluasi** — Admin dapat menerbitkan survei & melihat hasil agregat
  (lihat panduan Kaprodi bagian Survei).
- **Riwayat Aktivitas** — memantau catatan aktivitas (login, akses materi,
  pengumpulan tugas, dll.).

---

## Panduan Kaprodi

Kaprodi berfokus pada **monitoring lintas kelas & angkatan**, capaian CPL,
penetapan pembimbing TA/PKL, dan agenda/pengumuman umum.

### 1. Memantau Capaian CPL & Rekap Nilai

1. Buka menu **Nilai & CPL**.
2. Lihat **CAPAIAN CPL** per butir dengan indikator batang. Filter per angkatan
   lewat badge **Semua / 2024 / 2025 / …**.
3. Klik salah satu kelas di **SEMUA MATA KULIAH** untuk rekap nilai per kelas.
4. Klik **Ekspor Laporan Akreditasi** untuk mengunduh laporan multi-sheet
   (mengikuti filter angkatan).

### 2. Mengelola CPL Prodi

- Buka menu **CPL Prodi** untuk menambah/mengubah butir CPL (kode & deskripsi),
  lalu **Simpan**.

### 3. Menetapkan Dosen Pembimbing TA/PKL

1. Buka menu **Bimbingan TA & PKL**. Kaprodi melihat **seluruh** pengajuan
   Tugas Akhir dan PKL mahasiswa beserta statusnya
   (DIAJUKAN, DISETUJUI, BERJALAN, SELESAI, DITOLAK).
2. Pada pengajuan yang **belum ada pembimbing**, muncul formulir penetapan dosen.
   Pilih dosen pembimbing dari daftar, lalu simpan.
3. Klik judul TA / nama perusahaan PKL untuk membuka detail dan memantau
   **buku bimbingan digital** (jumlah sesi, catatan, tanda tangan).

### 4. Survei Evaluasi Pembelajaran

**Menerbitkan survei:**

1. Buka menu **Survei Evaluasi**.
2. Isi formulir survei: judul, pilih **kelas** sasaran, periode buka–tutup, dan
   pertanyaan. Klik **Terbitkan Survei**.

**Melihat hasil:**

- Pada daftar survei, klik **Lihat Hasil**. Hasil ditampilkan **agregat** saja
  (skala 1–5 dirata-rata + jawaban esai). **Identitas responden tidak disimpan**
  sehingga jawaban tidak dapat ditelusuri ke mahasiswa tertentu.

### 5. Kalender & Pengumuman Umum

- **Kalender Akademik** → **+ Tambah Agenda**. Kaprodi dapat mencentang
  **Agenda umum (semua prodi)** agar agenda tampil untuk semua pengguna.
- **Pengumuman** → tulis pengumuman dan centang **Pengumuman umum (semua prodi)**
  bila ingin menjangkau semua pengguna, lalu **Terbitkan**.

> Catatan: Kaprodi **tidak** membuat kelas (itu dilakukan Admin atau Dosen), namun
> dapat melihat seluruh kelas melalui menu **Mata Kuliah** dan **Nilai & CPL**.

---

## Panduan Dosen

Dosen mengelola kelas yang diampu: materi, tugas, kuis, presensi, peserta,
pemetaan CPMK, forum, serta bimbingan TA/PKL.

### 1. Membuat Kelas

1. Buka menu **Mata Kuliah** → klik **+ Buat Kelas**.
2. Isi kode, nama, SKS, semester, jumlah pertemuan, tahun ajaran, dan semester
   berjalan (dosen otomatis menjadi pengampu). Klik **Buat Kelas**.

Setelah kelas dibuka, gunakan **tab** di halaman detail kelas:
**Materi · Tugas · Kuis · Presensi · Forum · Kelompok · Peserta · CPMK**.

### 2. Mendaftarkan Peserta (Enroll Mahasiswa ke Kelas)

1. Buka kelas → tab **Peserta**.
2. Klik **+ Tambah Peserta**.
3. Centang mahasiswa yang akan didaftarkan, lalu klik **Tambahkan**.
4. Untuk mengeluarkan mahasiswa, klik ikon **✕** pada barisnya.

### 3. Mengunggah Materi & Menautkan Video Conference

1. Buka kelas → tab **Materi**. Setiap pertemuan ditampilkan sebagai kartu.
2. Pada pertemuan yang dituju, klik **Tambah materi**:
   - Isi **Judul materi**, pilih **berkas** (file), dan centang **wajib dibaca**
     bila materi wajib. Klik **Simpan**.
3. Untuk menautkan pertemuan daring, atur **Tautan Video Conference**:
   isi **Label** (mis. Zoom / Google Meet) dan **link** (`https://zoom.us/...`),
   serta **tanggal** pertemuan bila perlu, lalu **Simpan**. Tautan ini juga
   muncul di Kalender Akademik.

### 4. Membuat Tugas & Menilainya

#### a. Membuat tugas

1. Buka kelas → tab **Tugas** → klik **+ Buat Tugas**.
2. Isi **Judul Tugas**, **Deskripsi**, **Tipe Tugas** (**Individu** atau
   **Kelompok**), pertemuan terkait (opsional), dan **Deadline**.
3. (Opsional) Tambahkan **Rubrik Penilaian**: klik **+ Tambah kriteria**, isi
   nama kriteria dan skor maksimum per kriteria. Tanpa rubrik, dosen memberi
   **nilai akhir langsung** (0–100).
4. Klik **Buat Tugas**.

> Untuk tugas **Kelompok**, bentuk kelompok dulu di tab **Kelompok** (lihat poin 5).

#### b. Menilai tugas

1. Buka kelas → tab **Tugas** → klik tugas yang bersangkutan.
2. Anda melihat daftar mahasiswa (atau kelompok) beserta status pengumpulan,
   waktu kirim, tanda **Terlambat**, dan tautan unduh berkas.
3. Klik **Beri Nilai** (atau **Ubah Nilai** bila sudah pernah dinilai):
   - Jika ada **rubrik**, isi skor tiap kriteria (nilai akhir dihitung dari
     rubrik).
   - Jika tanpa rubrik, isi **Nilai Akhir (0–100)**.
   - Isi **Umpan balik** (opsional) untuk mahasiswa.
4. Klik **Simpan Nilai**. Nilai & umpan balik langsung terlihat oleh mahasiswa.

### 5. Membentuk Kelompok (untuk Tugas Kelompok)

1. Buka kelas → tab **Kelompok**.
2. Dua cara:
   - **Manual**: klik **+ Kelompok Manual**, isi **Nama kelompok**, centang
     anggota, lalu **Simpan Kelompok**.
   - **Acak**: isi jumlah kelompok, lalu klik **Buat Otomatis (Acak)** — sistem
     membagi peserta secara acak.
3. Mahasiswa yang belum masuk kelompok ditampilkan di bawah daftar. Hapus
   kelompok lewat ikon tempat sampah.

### 6. Membuat Kuis & Menilai Esai

#### a. Menyusun Bank Soal

1. Buka kelas → tab **Kuis** → klik **Bank Soal**.
2. Pada **SoalForm**, isi **Pertanyaan**, pilih tipe **Pilihan Ganda** atau
   **Esai**, isi **Bobot**:
   - **Pilihan Ganda**: isi opsi jawaban dan tandai jawaban yang benar.
   - **Esai**: cukup pertanyaan (dinilai manual oleh dosen).
3. Klik **Simpan Soal**. Soal tersimpan dan bisa dipakai ulang untuk beberapa kuis.

#### b. Membuat kuis

1. Tab **Kuis** → klik **+ Buat Kuis**.
2. Isi **Judul Kuis**, **Waktu Mulai**, **Waktu Selesai**, **Durasi (menit)**,
   **Maks. Percobaan**, dan pertemuan terkait (opsional).
3. Pada **Pilih Soal dari Bank Soal**, centang soal yang akan dipakai.
4. Klik **Buat Kuis**.

> Soal **Pilihan Ganda** dinilai **otomatis**. Soal **Esai** perlu dinilai manual.

#### c. Menilai jawaban esai

1. Tab **Kuis** → buka kuis yang bersangkutan → klik **Nilai Esai**.
2. Untuk tiap jawaban mahasiswa, isi skor (maksimum = bobot soal) dan simpan.
   Status berubah menjadi **Dinilai**.

### 7. Presensi Digital

1. Buka kelas → tab **Presensi**.
2. Pilih pertemuan pada **ISI PRESENSI PER PERTEMUAN**.
3. Tandai kehadiran tiap mahasiswa (mis. **Hadir**), lalu klik **Simpan Presensi**.

### 8. Memetakan CPMK ke CPL (agar Capaian CPL Terhitung)

1. Buka kelas → tab **CPMK** (**CPMK & Pemetaan CPL**).
2. Buat CPMK kelas, lalu:
   - Petakan **CPMK → CPL prodi** (dengan bobot).
   - Petakan **CPMK → tugas dan/atau soal** yang mengukurnya.
3. Klik **Simpan CPMK**. Setelah nilai masuk, capaian CPMK→CPL dihitung otomatis
   dan tampil di menu **Nilai & CPL** (untuk Kaprodi/Admin).

### 9. Forum, Kalender, Pengumuman, Survei, Bimbingan, Profil

- **Forum** (tab dalam kelas): klik untuk memulai topik, isi judul & isi, lalu
  **Terbitkan**; balas diskusi mahasiswa.
- **Kalender Akademik**: klik **+ Tambah Agenda**, isi judul, jenis (Kuliah,
  UTS, UAS, Libur, Yudisium, Lainnya), tanggal, dan kaitkan ke kelas Anda, lalu
  **Simpan**.
- **Pengumuman**: tulis pengumuman untuk kelas yang Anda ampu, lalu **Terbitkan**.
- **Survei Evaluasi**: dosen dapat **melihat hasil agregat** survei untuk kelas
  yang diampu (identitas responden dirahasiakan).
- **Bimbingan TA & PKL**: lihat mahasiswa yang Anda bimbing. Buka detail, klik
  **Catat Sesi Bimbingan Baru**, isi catatan sesi, bubuhkan **tanda tangan
  digital** (gambar di kanvas), lalu **Simpan Sesi Bimbingan**. Anda juga dapat
  mengubah status bimbingan (mis. BERJALAN → SELESAI).
- **Profil Saya**: perbarui **No. HP** dan **Foto Profil**, lalu **Simpan**.

---

## Panduan Mahasiswa

Mahasiswa mengakses materi, mengumpulkan tugas, mengerjakan kuis, melihat nilai
& progres, mengikuti forum & survei, serta mengajukan bimbingan TA/PKL.

### 1. Dashboard & Mata Kuliah

- **Dashboard**: ringkasan mata kuliah dan progres belajar.
- **Mata Kuliah**: daftar kelas yang Anda ambil. Klik salah satu untuk masuk ke
  tab **Materi · Tugas · Kuis · Presensi · Forum**.

### 2. Membaca Materi & Mengikuti Kelas Daring

1. Buka mata kuliah → tab **Materi**.
2. Klik materi untuk mengunduh/membukanya. Materi bertanda **wajib dibaca**
   sebaiknya diprioritaskan.
3. Klik **Tandai dibaca** setelah selesai — ini menaikkan **progres** belajar Anda.
4. Bila pertemuan memiliki **Tautan Video Conference**, klik tautannya untuk
   bergabung (juga tersedia di Kalender Akademik).

### 3. Mengumpulkan Tugas & Melihat Nilai

1. Buka mata kuliah → tab **Tugas** → pilih tugas.
2. Pilih berkas jawaban, lalu klik **Kumpulkan Tugas** (untuk tugas kelompok,
   cukup satu anggota mengumpulkan atas nama kelompok). Anda dapat
   **mengumpulkan ulang / ganti file** sebelum dinilai.
3. Setelah dosen menilai, halaman menampilkan **Nilai** dan **Umpan balik dosen**.
   Sebelum dinilai, statusnya *"Menunggu penilaian dosen."*

### 4. Mengerjakan Kuis

1. Buka mata kuliah → tab **Kuis** → pilih kuis yang sedang dibuka.
2. Klik **Mulai** untuk mengerjakan (perhatikan durasi & batas percobaan).
3. Jawab soal pilihan ganda dan/atau esai, lalu **Kumpulkan Jawaban**.
   - Nilai **pilihan ganda** keluar otomatis.
   - Soal **esai** menunggu penilaian dosen (*"Menunggu nilai esai"*).

### 5. Melihat Nilai & Progres

- Menu **Nilai & CPL** → **Nilai Saya**: rata-rata nilai per mata kuliah. Klik
  mata kuliah untuk rincian.

### 6. Presensi, Forum, Kalender, Pengumuman

- **Presensi** (tab dalam kelas): melihat rekap **Kehadiran Anda**.
- **Forum** (tab dalam kelas): membaca dan membalas diskusi.
- **Kalender Akademik**: agenda kuliah, ujian, libur, dan tautan pertemuan daring.
- **Pengumuman**: informasi dari dosen/kaprodi/admin.

### 7. Bimbingan TA & PKL

1. Buka menu **Bimbingan TA & PKL**.
2. **Mengajukan Tugas Akhir**: pada bagian **TUGAS AKHIR**, isi **Judul Tugas
   Akhir** dan **Abstraksi singkat** (opsional), lalu klik **Ajukan Judul TA**.
   Status awal **DIAJUKAN**.
3. **Mengajukan PKL**: pada bagian **PRAKTIK KERJA LAPANGAN**, isi **Nama
   perusahaan**, **Lokasi**, serta **Tanggal Mulai** dan **Tanggal Selesai**,
   lalu klik **Ajukan Lokasi PKL**.
4. Setelah Kaprodi menetapkan **dosen pembimbing**, Anda dapat membuka detail
   untuk memantau **buku bimbingan digital**: catatan tiap sesi beserta tanda
   tangan dosen, dan status (DIAJUKAN → DISETUJUI → BERJALAN → SELESAI).

### 8. Mengisi Survei Evaluasi (Anonim)

1. Buka menu **Survei Evaluasi**.
2. Pada survei yang berstatus dibuka, klik **Isi Survei**.
3. Jawab pertanyaan skala 1–5 dan esai, lalu **Kirim Jawaban (Anonim)**.
   Jawaban Anda **anonim** dan tidak dapat dilihat dosen secara individual.
   Survei yang sudah diisi ditandai **Sudah diisi**.

### 9. Profil Saya

- Menu **Profil Saya**: melihat data diri, mata kuliah yang diambil, dan Dosen
  Pembimbing Akademik. Anda dapat memperbarui **No. HP** dan **Foto Profil**,
  lalu **Simpan**.

---

## Catatan Kata Sandi & Keamanan

- **Kata sandi default:**
  - Mahasiswa (manual/import) = **NIM**.
  - Dosen (manual/import) = **NIP**.
- Akun demo bawaan (setelah seed data contoh):

  | Peran | Login | Kata Sandi |
  |---|---|---|
  | Admin | `admin@polibali.ac.id` | `admin123` |
  | Kaprodi | `kaprodi@polibali.ac.id` | `kaprodi123` |
  | Dosen | `rani@polibali.ac.id` | `dosen123` |
  | Mahasiswa | NIM `2310301001` | `mahasiswa123` |

- Untuk keamanan produksi, sebaiknya **hapus/nonaktifkan akun demo** dan data
  contoh setelah data asli dimasukkan.
- Login dapat memakai **email, NIM, atau NIP** sesuai peran.
- Akun yang dinonaktifkan Admin (status **Nonaktif**) tidak dapat masuk.

---

*Panduan ini mengikuti tampilan dan alur aplikasi StrataLMS saat dokumen dibuat.
Bila ada menu/tombol yang berbeda setelah pembaruan aplikasi, ikuti label yang
tampil di layar.*

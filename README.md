# KelasHub – Learning Management System

KelasHub adalah aplikasi pembelajaran berbasis web yang dirancang untuk membantu proses pengelolaan aktivitas akademik, khususnya mata kuliah, tugas, pengumpulan tugas, penilaian, dan pemantauan aktivitas pembelajaran.

Proyek ini dikembangkan sebagai **Tugas Ujian Akhir Semester (UAS) mata kuliah Interaksi Manusia dan Komputer (IMK)**.

## Fitur Aplikasi

KelasHub menyediakan antarmuka dengan tiga jenis pengguna, yaitu mahasiswa, dosen, dan admin. Setiap peran memiliki menu serta hak akses yang berbeda.

### 1. Mahasiswa

- Melihat dashboard dan informasi mata kuliah.
- Mencari serta melihat detail mata kuliah.
- Melihat daftar tugas, instruksi, lampiran, dan tenggat pengumpulan.
- Mengumpulkan tugas.
- Melihat riwayat dan status pengumpulan tugas.
- Melihat nilai serta umpan balik dari dosen.
- Menerima dan membaca notifikasi.
- Mengakses pusat bantuan dan mengirim laporan masalah.
- Mengelola profil dan pengaturan akun.

### 2. Dosen

- Melihat dashboard dan mata kuliah yang diampu.
- Membuat, melihat, mengubah, dan mengelola tugas.
- Melihat pengumpulan tugas mahasiswa.
- Memberikan nilai dan umpan balik.
- Melihat laporan aktivitas pembelajaran.
- Mengekspor laporan ke format **PDF** dan **Excel (.xlsx)**.
- Mengakses notifikasi, pusat bantuan, dan pengaturan profil.

### 3. Admin

- Melihat dashboard administrasi.
- Mengelola akun pengguna.
- Mengelola data mata kuliah.
- Membuat dan mengelola pengumuman.
- Memantau aktivitas akademik melalui menu monitoring dan laporan.
- Mengakses pusat bantuan dan pengaturan profil.

### Fitur Pendukung

- Antarmuka berdasarkan peran pengguna (*role-based interface*).
- Halaman masuk, pendaftaran akun, dan alur lupa/reset password.
- Pencarian dan penyaringan data mata kuliah maupun tugas.
- Notifikasi dan penanda notifikasi yang sudah dibaca.
- Validasi unggahan file pada formulir yang mendukung lampiran.
- Penyimpanan data prototipe menggunakan `localStorage` pada browser.

## Teknologi yang Digunakan

| Teknologi | Kegunaan |
|---|---|
| React 19 | Membangun antarmuka dan komponen aplikasi |
| TypeScript | Menambahkan tipe data pada kode JavaScript |
| Vite | Development server dan proses build aplikasi |
| Tailwind CSS 4 | Styling dan tata letak antarmuka |
| jsPDF | Membuat file laporan PDF |
| jsPDF-AutoTable | Membuat tabel pada laporan PDF |
| SheetJS (`xlsx`) | Membuat dan mengekspor laporan Excel |

## Persyaratan Menjalankan Aplikasi

Pastikan perangkat telah memasang:

- **Node.js 22**
- **pnpm 10.34.3** (disarankan, sesuai konfigurasi proyek)
- Git (opsional, jika mengambil proyek melalui clone)

## Instalasi dan Menjalankan Proyek

1. Clone repository:

   ```bash
   git clone https://github.com/christianpea/TUGAS_PROJECT_UAS_IMK.git
   ```

2. Masuk ke direktori proyek:

   ```bash
   cd TUGAS_PROJECT_UAS_IMK
   ```

3. Instal seluruh dependensi:

   ```bash
   pnpm install
   ```

4. Jalankan server pengembangan:

   ```bash
   pnpm dev
   ```

5. Buka alamat lokal yang ditampilkan oleh Vite pada terminal. Secara bawaan, Vite biasanya menggunakan `http://localhost:5173`.

## Perintah yang Tersedia

| Perintah | Keterangan |
|---|---|
| `pnpm dev` | Menjalankan aplikasi dalam mode pengembangan |
| `pnpm build` | Membuat hasil build untuk produksi |
| `pnpm preview` | Menjalankan preview dari hasil build |
| `pnpm format` | Memformat kode menggunakan oxfmt |

Untuk memeriksa hasil build, jalankan:

```bash
pnpm build
```

## Struktur Direktori

```text
TUGAS_PROJECT_UAS_IMK/
├── .figma/             # Konfigurasi proyek Figma Make
├── public/             # Aset statis aplikasi
├── src/
│   ├── App.tsx         # Komponen utama dan alur aplikasi
│   ├── main.tsx        # Entry point React
│   └── index.css       # Style global dan Tailwind CSS
├── index.html          # Dokumen HTML utama
├── package.json        # Dependensi dan script proyek
├── pnpm-lock.yaml      # Lockfile dependensi pnpm
├── tsconfig.json       # Konfigurasi TypeScript
└── vite.config.ts      # Konfigurasi Vite
```

## Catatan Pengembangan

Repository ini merupakan **prototipe front-end**. Data contoh dan perubahan data aplikasi disimpan di `localStorage` browser. Dengan demikian, data tidak tersimpan pada server atau database terpusat dan tidak otomatis tersinkronisasi antarperangkat maupun antar-browser.

Mekanisme autentikasi dan pengelolaan data pada versi ini ditujukan untuk demonstrasi alur serta antarmuka aplikasi. Sebelum digunakan pada lingkungan produksi, aplikasi perlu dilengkapi backend, database, autentikasi yang aman, otorisasi di sisi server, dan pengelolaan penyimpanan file.

## Tujuan Proyek

Proyek ini bertujuan menerapkan prinsip Interaksi Manusia dan Komputer dalam perancangan antarmuka sistem pembelajaran, dengan memperhatikan kemudahan navigasi, konsistensi tampilan, pembagian hak akses pengguna, serta kejelasan alur pengelolaan tugas dan penilaian.

---

**Dibuat untuk keperluan akademik – Ujian Akhir Semester (UAS) Interaksi Manusia dan Komputer.**

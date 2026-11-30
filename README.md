# Mediatama Video — Sistem Perizinan Menonton Video

Aplikasi web berbasis Laravel 12 dan Inertia.js (React) untuk mengatur perizinan menonton video. Admin mengelola data customer dan mengunggah file video ke penyimpanan privat, sementara customer mengajukan permintaan akses untuk menonton video pada rentang waktu yang disetujui admin.

---

## Fitur Utama

### Admin
- **Dashboard & Insight**: Ringkasan statistik (customer, video, permintaan pending, akses aktif) beserta panel **Perlu ditinjau**, **Segera berakhir**, **Aktivitas terbaru**, dan **Video terpopuler**.
- **Kelola Customer (CRUD + Nonaktifkan / Aktifkan Kembali)**: Tambah, edit, cari, filter status (**Aktif** / **Tidak aktif**), **Nonaktifkan** (soft delete), dan **Aktifkan kembali** akun customer. Menonaktifkan customer otomatis membatalkan akses aktif/terjadwal dan menolak permintaan yang masih pending; customer yang tidak aktif tidak dapat login.
- **Kelola Video (CRUD + Upload Privat + Thumbnail)**: Unggah file video (`.mp4` / `.webm`) ke disk privat (`storage/app/private/videos`), perbarui metadata atau ganti file video (file lama otomatis dihapus), serta soft delete video (file fisik tetap dipertahankan, akses aktif/terjadwal dibatalkan). Mendukung **thumbnail** lewat upload manual, **auto-capture frame detik ke-0** otomatis di browser saat memilih video, dan thumbnail default bawaan jika belum ada thumbnail.
- **Kelola Permintaan Akses**: Filter berdasarkan status (`pending`, `approved`, `rejected`, `all`) dan cari nama customer, setujui permintaan dengan menentukan rentang waktu (`starts_at` dan `ends_at`), atau tolak dengan catatan admin.
- **Kelola Akses Langsung**: Berikan akses langsung ke customer tanpa menunggu permintaan, filter riwayat akses per customer, **Edit periode akses** (hanya untuk akses yang masih terjadwal atau aktif, dengan validasi bentrok), dan **Batalkan** akses aktif/terjadwal kapan saja.
- **Log Aktivitas**: Memantau seluruh riwayat aktivitas permintaan & akses (`/admin/logs`) — mulai dari pengajuan, persetujuan, penolakan, pemberian akses langsung, **periode diubah** (beserta periode lama & baru), pembatalan, hingga kedaluwarsa — dengan filter customer, video, jenis aktivitas, dan rentang tanggal.

### Customer
- **Katalog Video**: Melihat seluruh daftar video beserta thumbnail, pencarian judul/deskripsi, dan status akses masing-masing (`none`, `pending`, `rejected`, `scheduled`, `active`, `expired`).
- **Permintaan Akses**: Mengajukan permintaan akses video (dengan pesan opsional) ketika belum memiliki akses, ditolak, atau masa akses sudah berakhir/dibatalkan.
- **Halaman Tonton Terproteksi**: Memutar video dalam satu panel bersama judul & deskripsi dengan dukungan *seeking* (HTTP `206 Partial Content` / `Range`) serta hitung mundur sisa waktu akses. Saat waktu habis, pemutaran dihentikan dan customer diarahkan kembali ke dashboard.
- **Riwayat Permintaan**: Memantau status (dengan filter status & pencarian) serta catatan admin dari seluruh permintaan akses yang pernah diajukan (`/my-requests`).
- **Riwayat**: Memantau log aktivitas permintaan & akses milik sendiri (`/my-activity`) — termasuk event **periode diubah** — dengan filter video, jenis aktivitas, dan rentang tanggal.

### Pengalaman Pengguna & Navigasi
- **Responsif (Desktop & Mobile)**: Daftar data pada layar desktop menggunakan **tabel + pagination**, sedangkan pada layar mobile menggunakan **kartu + infinite scroll**.
- **Breadcrumb**: Halaman turunan (seperti form tambah/edit customer, form tambah/edit video, dan halaman tonton) dilengkapi **breadcrumb** dan tombol kembali.
- **Onboarding Tour**: Panduan interaktif otomatis saat pengguna (Admin maupun Customer) login untuk pertama kalinya. Status penyelesaian disimpan pada kolom `users.tour_completed_at` melalui `POST /tour/complete`, dan tour dapat dibuka ulang kapan saja melalui tombol panduan di antarmuka.

---

## Kesesuaian dengan Brief

| Poin Brief | Kebutuhan | Implementasi / Halaman |
|---|---|---|
| **1** | Sistem perizinan menonton video oleh admin (upload video, bukan link URL) | Upload file `.mp4`/`.webm` ke disk privat (`storage/app/private/videos`) di `/admin/videos` dan streaming terproteksi di `/videos/{video}/stream` |
| **2** | Memiliki 2 user level (`admin`, `customer`) | Guard `web` + enum `UserRole` (`admin`, `customer`) + middleware `role:admin` & `role:customer` |
| **3** | Admin memiliki hak CRUD data customer & video, serta memberi akses customer | CRUD Customer di `/admin/customers` (Delete = **Nonaktifkan** via soft delete, bisa **Aktifkan kembali**), CRUD Video di `/admin/videos` (Delete = **soft delete**), dan pemberian akses langsung di `/admin/accesses` |
| **4** | Customer dapat request menonton video & menonton video yang disetujui admin | Katalog & tombol **Ajukan Akses** di `/dashboard`, halaman tonton terproteksi di `/videos/{video}/watch`, permintaan di `/my-requests`, dan riwayat aktivitas di `/my-activity` |
| **5a** | Sistem dibuat dengan framework | Laravel 12 (PHP ^8.2) + Inertia.js + React + Tailwind CSS 4 |
| **5b** | Jumlah 4 tabel atau lebih | 5 tabel inti (`users`, `videos`, `video_requests`, `video_accesses`, `video_access_changes`) + tabel sistem Laravel (`sessions`, `cache`, `jobs`, `password_reset_tokens`) |
| **5c (a)** | Admin membuat data customer dan data video | Halaman `/admin/customers/create` dan `/admin/videos/create` |
| **5c (b)** | Customer meminta akses untuk melihat video | Aksi `POST /videos/{video}/request` dari `/dashboard` |
| **5c (c)** | Admin mengonfirmasi permintaan dengan skala waktu terbatas | Halaman `/admin/requests` (`Setujui` dengan input `starts_at` & `ends_at`, atau `Tolak`) |
| **5c (d)** | Customer melihat video sesuai tenggang waktu yang diberikan | Halaman `/videos/{video}/watch` dengan hitung mundur + validasi waktu di setiap request `/videos/{video}/stream` |
| **5c (e)** | Saat waktu habis customer bisa meminta akses ulang ke admin | Status akses otomatis menjadi `expired` setelah `ends_at` terlewati atau akses dibatalkan, sehingga tombol **Ajukan Akses** aktif kembali |

> **Catatan Soft Delete:** Penghapusan customer di UI menggunakan istilah **Nonaktifkan** (soft delete, dapat diaktifkan kembali lewat tombol **Aktifkan kembali**). Penghapusan video juga menggunakan **soft delete** (file fisik tetap dipertahankan agar riwayat permintaan/akses tetap konsisten).

---

## Tech Stack

- **Backend**: Laravel 12 (PHP ^8.2), MySQL
- **Frontend**: Inertia.js + React (JSX), Tailwind CSS 4, Vite
- **Autentikasi**: Session auth bawaan Laravel (guard `web`, tanpa Sanctum atau starter kit) dengan middleware role (`admin` / `customer`)
- **Penyimpanan & Streaming**: Disk lokal privat (`storage/app/private/videos` dan `storage/app/private/thumbnails`) tanpa symlink (`storage:link`), dilayani melalui `/videos/{video}/stream` (HTTP `Range`) dan `/videos/{video}/thumbnail`

---

## Struktur Data (5 Tabel Inti)

```text
users ──< video_requests >── videos
  │            │ 1 : 0..1       │
  └──────< video_accesses >─────┘
                 │
                 └──< video_access_changes
```

1. **`users`**: Data akun admin dan customer (`name`, `email`, `phone`, `role`, `password`, `tour_completed_at`, `deleted_at` soft delete).
2. **`videos`**: Metadata video terunggah (`title`, `description`, `file_path`, `thumbnail_path`, `original_name`, `mime_type`, `size`, `uploaded_by`, `deleted_at` soft delete).
3. **`video_requests`**: Permintaan akses dari customer (`user_id`, `video_id`, `status` `pending|approved|rejected`, `message`, `admin_note`, `reviewed_by`, `reviewed_at`).
4. **`video_accesses`**: Izin menonton yang berlaku (`user_id`, `video_id`, `video_request_id` nullable, `starts_at`, `ends_at`, `granted_by`, `revoked_at`, `revoked_by`).
5. **`video_access_changes`**: Riwayat perubahan periode akses (`video_access_id`, `old_starts_at`, `old_ends_at`, `new_starts_at`, `new_ends_at`, `changed_by`, `created_at`).

---

## Cara Install (Lokal)

### Prasyarat
- PHP >= 8.2 (ekstensi `pdo_mysql`, `fileinfo`, `mbstring`, `openssl`)
- Composer
- Node.js & npm
- MySQL / MariaDB

### Langkah Instalasi

1. **Clone repository dan masuk ke direktori project:**
   ```bash
   git clone <url-repo> test-mediatama
   cd test-mediatama
   ```

2. **Install dependensi PHP & JavaScript:**
   ```bash
   composer install
   npm install
   npm run build
   ```
   *(Untuk mode pengembangan dengan hot-reload Vite, gunakan `npm run dev`.)*

3. **Siapkan file environment:**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
   Sesuaikan konfigurasi database MySQL pada `.env`:
   ```env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=test_mediatama
   DB_USERNAME=root
   DB_PASSWORD=
   ```

4. **Siapkan database (pilih salah satu opsi):**
   - **Opsi A — Migration & Seeder:**
     Buat database kosong `test_mediatama` di MySQL, lalu jalankan:
     ```bash
     php artisan migrate --seed
     ```
   - **Opsi B — Import SQL Dump:**
     Buat database kosong `test_mediatama` di MySQL, lalu import file `database/database.sql`:
     ```bash
     mysql -u root test_mediatama < database/database.sql
     ```
     Lalu jalankan `php artisan db:seed --class=VideoSeeder` setelah import SQL agar 5 file video & thumbnail contoh disalin ke `storage/app/private/`.

5. **Jalankan server lokal:**
   ```bash
   php artisan serve
   ```
   Buka `http://127.0.0.1:8000` di browser.

> **Catatan:** Seeder (`php artisan db:seed`) menyediakan 3 akun demo dan 5 video pembelajaran contoh beserta thumbnail-nya ke `storage/app/private/` (`VideoSeeder`). Jika mengimpor `database/database.sql` secara manual, jalankan `php artisan db:seed --class=VideoSeeder` setelah import SQL.

---

## Akun Demo

| Role | Nama | Email | Password |
|---|---|---|---|
| Admin | Admin Mediatama | `admin@mediatama.test` | `password` |
| Customer | Budi Santoso | `budi@mediatama.test` | `password` |
| Customer | Sari Wulandari | `sari@mediatama.test` | `password` |

---

## Konfigurasi Batas Ukuran Upload Video

Ukuran maksimal upload video dan thumbnail diatur melalui variabel `.env`:

```env
VIDEO_MAX_SIZE_MB=50
```

Pastikan konfigurasi PHP (`php.ini` atau **MultiPHP INI Editor** di cPanel) memiliki batas yang lebih besar atau sama dengan nilai `VIDEO_MAX_SIZE_MB`:
- `upload_max_filesize` >= `VIDEO_MAX_SIZE_MB` (mis. `64M`)
- `post_max_size` > `upload_max_filesize` (mis. `72M`)
- `max_execution_time` dan `max_input_time` memadai untuk proses upload (mis. `300`)

### Sesi Login (1 Tahun)
- Secara default, `.env.example` mengatur masa berlaku sesi login selama **1 tahun** (`SESSION_LIFETIME=525600` menit) dan tetap aktif saat browser ditutup (`SESSION_EXPIRE_ON_CLOSE=false`), sehingga pengguna tidak perlu sering login ulang.

---

## Ringkasan Deploy ke Shared Hosting (Tanpa Symlink)

Aplikasi dirancang agar berjalan di shared hosting **tanpa `storage:link` dan tanpa symlink**:

1. **Build di lokal:** Jalankan `npm ci && npm run build` dan `composer install --no-dev --optimize-autoloader` di komputer lokal.
2. **Struktur folder:**
   - Upload seluruh isi project (kecuali `node_modules/` dan `.git/`) ke folder di luar `public_html`, misalnya `~/mediatama-app`.
   - **Salin** isi folder `public/` (termasuk `build/`, `.htaccess`, dan `index.php`) ke `~/public_html`.
   - Pada `~/public_html/index.php`, arahkan path `maintenance.php`, `vendor/autoload.php`, dan `bootstrap/app.php` ke `~/mediatama-app`, lalu tambahkan `$app->usePublicPath(__DIR__);` setelah `$app` dibuat agar aset Vite terbaca dari `public_html`. *(Jika memakai subdomain/addon domain yang mengizinkan pengaturan Document Root langsung ke `~/mediatama-app/public`, `index.php` tidak perlu diubah.)*
   - Setiap kali melakukan `npm run build` ulang, salin ulang `public/build` ke `~/public_html/build`.
3. **Environment & Database:**
   - Siapkan `.env` produksi (`APP_ENV=production`, `APP_DEBUG=false`, `APP_URL`, kredensial MySQL cPanel, `VIDEO_MAX_SIZE_MB` sesuai limit PHP hosting).
   - Import `database/database.sql` lewat **phpMyAdmin**, lalu jalankan `php artisan db:seed --class=VideoSeeder` jika ingin menyertakan video contoh.
4. **Permission & Cache:**
   - Pastikan folder `storage/` (termasuk `storage/app/private/videos` dan `storage/app/private/thumbnails`) serta `bootstrap/cache/` bersifat *writable* (`755` / `775`).
   - **Jangan** menjalankan `php artisan storage:link`.
   - Jalankan `php artisan config:cache`, `php artisan route:cache`, dan `php artisan view:cache`.

---

## Pengujian

Jalankan seluruh automated test (menggunakan SQLite in-memory sesuai konfigurasi `phpunit.xml`):

```bash
php artisan test
```

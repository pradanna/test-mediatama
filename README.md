# Mediatama Video — Sistem Perizinan Menonton Video

Aplikasi web berbasis Laravel 12 dan Inertia.js (React) untuk mengatur perizinan menonton video. Admin mengelola data customer dan mengunggah file video ke penyimpanan privat, sementara customer mengajukan permintaan akses untuk menonton video pada rentang waktu yang disetujui admin.

---

## Fitur Utama

### Admin
- **Dashboard Statistik**: Ringkasan jumlah customer, video, permintaan akses pending, dan akses yang sedang aktif.
- **Kelola Customer (CRUD)**: Tambah, edit, cari, dan hapus (soft delete) akun customer. Menghapus customer otomatis mencabut akses aktif/terjadwal dan menolak permintaan yang masih pending.
- **Kelola Video (CRUD + Upload Privat)**: Unggah file video (`.mp4` / `.webm`) ke disk privat (`storage/app/private/videos`), perbarui metadata atau ganti file video (file lama otomatis dihapus), dan soft delete video (file fisik tetap dipertahankan, akses aktif/terjadwal dicabut).
- **Kelola Permintaan Akses**: Filter berdasarkan status (`pending`, `approved`, `rejected`, `all`), setujui permintaan dengan menentukan waktu mulai (`starts_at`) dan selesai (`ends_at`), atau tolak dengan catatan admin.
- **Kelola Akses Langsung**: Berikan akses langsung ke customer tanpa menunggu permintaan, filter riwayat akses per customer, dan cabut akses aktif/terjadwal kapan saja.

### Customer
- **Katalog Video**: Melihat seluruh daftar video beserta status akses masing-masing (`none`, `pending`, `rejected`, `scheduled`, `active`, `expired`).
- **Permintaan Akses**: Mengajukan permintaan akses video (dengan pesan opsional) ketika belum memiliki akses, ditolak, atau masa akses sudah berakhir/dicabut.
- **Halaman Tonton Terproteksi**: Memutar video dengan dukungan *seeking* (HTTP `206 Partial Content` / `Range`) serta hitung mundur sisa waktu akses. Saat waktu habis, pemutaran dihentikan dan customer diarahkan kembali ke dashboard.
- **Riwayat Permintaan**: Memantau status dan catatan admin dari seluruh permintaan akses yang pernah diajukan.

### Onboarding Tour
- Aplikasi menyediakan **onboarding tour** interaktif otomatis saat pengguna (Admin maupun Customer) login untuk pertama kalinya.
- Status penyelesaian tour disimpan pada kolom `users.tour_completed_at` melalui endpoint `POST /tour/complete`, sehingga tour tidak muncul berulang kali setelah diselesaikan/dilewati, namun tetap dapat dibuka ulang kapan saja melalui tombol panduan di antarmuka.

---

## Tech Stack

- **Backend**: Laravel 12 (PHP ^8.2), MySQL
- **Frontend**: Inertia.js + React (JSX), Tailwind CSS 4, Vite
- **Autentikasi**: Session auth bawaan Laravel (guard `web`, tanpa Sanctum atau starter kit) dengan middleware role (`admin` / `customer`)
- **Penyimpanan & Streaming**: Disk lokal privat (`storage/app/private/videos`) tanpa symlink (`storage:link`), dilayani melalui controller `/videos/{video}/stream` dengan pengecekan izin di setiap request termasuk HTTP `Range`

---

## Struktur Data (4 Tabel Inti)

```text
users ──< video_requests >── videos
  │            │ 1 : 0..1       │
  └──────< video_accesses >─────┘
```

1. **`users`**: Data akun admin dan customer (`name`, `email`, `phone`, `role`, `password`, `tour_completed_at`, `deleted_at` soft delete).
2. **`videos`**: Metadata video terunggah (`title`, `description`, `file_path`, `original_name`, `mime_type`, `size`, `uploaded_by`, `deleted_at` soft delete).
3. **`video_requests`**: Permintaan akses dari customer (`user_id`, `video_id`, `status` `pending|approved|rejected`, `message`, `admin_note`, `reviewed_by`, `reviewed_at`).
4. **`video_accesses`**: Izin menonton yang berlaku (`user_id`, `video_id`, `video_request_id` nullable, `starts_at`, `ends_at`, `granted_by`, `revoked_at`).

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

5. **Jalankan server lokal:**
   ```bash
   php artisan serve
   ```
   Buka `http://127.0.0.1:8000` di browser.

> **Catatan:** Seeder (`php artisan db:seed`) juga menyediakan 5 video pembelajaran contoh beserta thumbnail-nya ke `storage/app/private/` (`VideoSeeder`). Jika mengimpor `database/database.sql` secara manual, jalankan `php artisan db:seed --class=VideoSeeder` agar file video dan thumbnail contoh disalin ke `storage/app/private/`.

---

## Akun Demo

| Role | Nama | Email | Password |
|---|---|---|---|
| Admin | Admin Mediatama | `admin@mediatama.test` | `password` |
| Customer | Budi Santoso | `budi@mediatama.test` | `password` |
| Customer | Sari Wulandari | `sari@mediatama.test` | `password` |

---

## Alur Penggunaan

1. **Admin mengunggah video**: Admin login → masuk ke menu **Video** → unggah file `.mp4` atau `.webm` beserta judul dan deskripsi.
2. **Customer meminta akses**: Customer login → melihat daftar video di **Dashboard** → klik **Minta Akses** pada video yang diinginkan (dapat menyertakan pesan).
3. **Admin memproses permintaan**: Admin masuk ke menu **Permintaan** → klik **Setujui** lalu tentukan rentang waktu (`starts_at` dan `ends_at`), atau **Tolak** dengan catatan. Admin juga dapat memberi akses langsung atau mencabut akses dari menu **Akses**.
4. **Customer menonton video**: Selama waktu sekarang berada di antara `starts_at` dan `ends_at` (dan belum dicabut), status berubah menjadi **Aktif** dan customer dapat membuka halaman tonton beserta hitung mundur sisa waktu. Setelah waktu habis, customer dapat mengajukan permintaan ulang.

---

## Konfigurasi Batas Ukuran Upload Video

Ukuran maksimal upload video diatur melalui variabel `.env`:

```env
VIDEO_MAX_SIZE_MB=50
```

Pastikan konfigurasi PHP (`php.ini` atau **MultiPHP INI Editor** di cPanel) memiliki batas yang lebih besar atau sama dengan nilai `VIDEO_MAX_SIZE_MB`:
- `upload_max_filesize` >= `VIDEO_MAX_SIZE_MB` (mis. `64M`)
- `post_max_size` > `upload_max_filesize` (mis. `72M`)
- `max_execution_time` dan `max_input_time` memadai untuk proses upload (mis. `300`)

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
   - Import `database/database.sql` lewat **phpMyAdmin**.
4. **Permission & Cache:**
   - Pastikan folder `storage/` (termasuk `storage/app/private/videos`) dan `bootstrap/cache/` bersifat *writable* (`755` / `775`).
   - **Jangan** menjalankan `php artisan storage:link`.
   - Jalankan `php artisan config:cache`, `php artisan route:cache`, dan `php artisan view:cache`.

---

## Pengujian

Jalankan seluruh automated test (menggunakan SQLite in-memory sesuai konfigurasi `phpunit.xml`):

```bash
php artisan test
```

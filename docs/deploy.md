# Panduan Deploy ke Shared Hosting (cPanel)

Panduan ini disusun khusus untuk lingkungan shared hosting **tanpa dukungan symlink** (tanpa `php artisan storage:link` dan tanpa symlink `public_html` -> `public`). File video disimpan secara privat di `storage/app/private/videos` dan dilayani lewat controller (`/videos/{video}/stream`).

---

## 1. Persiapan Build di Lokal

Shared hosting umumnya tidak menyediakan Node.js dan terkadang tidak menyediakan akses SSH. Siapkan paket produksi di komputer lokal terlebih dahulu:

1. Build aset frontend (Vite):
   ```bash
   npm ci
   npm run build
   ```
   Hasil build berada di `public/build/`.

2. Install dependensi PHP produksi (jika hosting tanpa SSH atau Composer):
   ```bash
   composer install --no-dev --optimize-autoloader
   ```
   > Jika hosting menyediakan SSH + Composer, langkah ini dapat dijalankan langsung di server setelah upload.

---

## 2. Struktur Folder di Hosting (Tanpa Symlink)

### Opsi A — Domain Utama (`public_html`)

Letakkan folder aplikasi **di luar** `public_html` agar file `.env`, `storage/`, dan source code tidak dapat diakses publik:

```text
~/
├── mediatama-app/          # Isi root project Laravel (app, bootstrap, config, database, routes, storage, vendor, .env)
└── public_html/            # Salinan isi folder public/ (index.php, .htaccess, build/, images/, favicon.ico, dll.)
```

Langkahnya:
1. Upload seluruh folder project (kecuali `node_modules/` dan `.git/`) ke `~/mediatama-app`.
2. **Salin** seluruh isi folder `public/` (termasuk `build/`, `.htaccess`, dan `index.php`) ke `~/public_html`. **Jangan** membuat symlink.
3. Edit `~/public_html/index.php` agar menunjuk ke `~/mediatama-app` dan menetapkan `public_path()` ke `public_html`:

```php
<?php

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

$appPath = __DIR__.'/../mediatama-app';

// Determine if the application is in maintenance mode...
if (file_exists($maintenance = $appPath.'/storage/framework/maintenance.php')) {
    require $maintenance;
}

// Register the Composer autoloader...
require $appPath.'/vendor/autoload.php';

// Bootstrap Laravel and handle the request...
/** @var Application $app */
$app = require_once $appPath.'/bootstrap/app.php';
$app->usePublicPath(__DIR__);

$app->handleRequest(Request::capture());
```

> **Penting:** Setiap kali melakukan `npm run build` ulang, **salin ulang** folder `public/build` ke `~/public_html/build` (hapus manifest/aset lama terlebih dahulu agar tidak menumpuk).

### Opsi B — Subdomain / Addon Domain (Lebih Sederhana)

Jika menggunakan subdomain atau addon domain di cPanel yang mengizinkan pengaturan **Document Root** secara langsung:
- Upload project ke `~/mediatama-app`.
- Arahkan Document Root domain/subdomain langsung ke `~/mediatama-app/public` melalui menu **Domains** di cPanel.
- Dengan cara ini `public/index.php` tidak perlu diubah dan aset `public/build` langsung terbaca.

---

## 3. Konfigurasi `.env` Produksi

Buat atau edit `~/mediatama-app/.env`:

```env
APP_NAME="Mediatama Video"
APP_ENV=production
APP_KEY=base64:ISI_DENGAN_HASIL_KEY_GENERATE
APP_DEBUG=false
APP_URL=https://domain-anda.com
APP_TIMEZONE=Asia/Jakarta
APP_LOCALE=id

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=nama_database_cpanel
DB_USERNAME=user_database_cpanel
DB_PASSWORD=password_database_cpanel

SESSION_DRIVER=database
FILESYSTEM_DISK=local

# Sesuaikan dengan limit upload PHP di hosting (dalam MB)
VIDEO_MAX_SIZE_MB=50
```

> Pastikan `APP_KEY` terisi (dapat di-generate di lokal dengan `php artisan key:generate --show` lalu ditempel ke `.env` produksi).

---

## 4. Import Database (`database.sql`)

1. Buka **MySQL Databases** di cPanel, buat database baru, buat user database, dan berikan hak akses **All Privileges**.
2. Buka **phpMyAdmin**, pilih database yang baru dibuat.
3. Masuk ke tab **Import**, pilih file `database/database.sql` dari repository, lalu klik **Go / Kirim**.
4. Akun demo bawaan sudah tersedia di dalam dump (`admin@mediatama.test`, `budi@mediatama.test`, `sari@mediatama.test` dengan password `password`). Segera ubah password admin setelah login pertama di produksi.

---

## 5. Pengaturan Limit Upload PHP (MultiPHP INI Editor)

Agar upload file video berjalan lancar, buka **MultiPHP INI Editor** di cPanel, pilih domain/direktori aplikasi, dan sesuaikan nilai berikut (contoh untuk batas video 50 MB):

| Directive | Nilai Rekomendasi | Keterangan |
|---|---|---|
| `upload_max_filesize` | `64M` | Harus `>= VIDEO_MAX_SIZE_MB` |
| `post_max_size` | `72M` | Harus **lebih besar** dari `upload_max_filesize` |
| `max_execution_time` | `300` | Waktu eksekusi maksimal saat upload (detik) |
| `max_input_time` | `300` | Waktu maksimal penerimaan input POST (detik) |
| `memory_limit` | `256M` | Memori PHP yang tersedia |

Pastikan `VIDEO_MAX_SIZE_MB` di `.env` tidak melebihi `upload_max_filesize`.

---

## 6. Permission Folder & Cache

1. Pastikan folder berikut dapat ditulis oleh web server (**writable**, mis. `755` atau `775` melalui File Manager / SSH):
   - `~/mediatama-app/storage/` (beserta seluruh subfoldernya, termasuk `storage/app/private/videos`)
   - `~/mediatama-app/bootstrap/cache/`
2. **Larangan symlink:** **Jangan** menjalankan `php artisan storage:link` dan **jangan** membuat symlink apa pun.
3. Optimalkan cache konfigurasi, route, dan view:
   - **Dengan SSH:**
     ```bash
     cd ~/mediatama-app
     php artisan config:cache
     php artisan route:cache
     php artisan view:cache
     ```
   - **Tanpa SSH:** tambahkan route sementara di `routes/web.php` (atau jalankan sekali via script PHP sementara yang memanggil `Artisan::call('config:cache')`, `route:cache`, `view:cache`), akses URL-nya sekali, lalu **segera hapus** route/file sementara tersebut.

---

## 7. Checklist Verifikasi Pasca-Deploy

Lakukan pengujian berikut setelah deploy selesai:

- [ ] **Login**: masuk sebagai admin (`admin@mediatama.test`) dan customer (`budi@mediatama.test`) berhasil serta redirect sesuai role.
- [ ] **Upload video**: admin mengunggah file `.mp4`/`.webm` hingga mendekati batas `VIDEO_MAX_SIZE_MB`; file tersimpan di `storage/app/private/videos/` dan **tidak** dapat diakses langsung lewat URL publik.
- [ ] **Tonton & seek**: setujui akses untuk customer, buka halaman tonton, pastikan video dapat diputar dan progress bar dapat di-seek (HTTP `206 Partial Content` bekerja).
- [ ] **Akses kedaluwarsa**: cabut akses atau tunggu hingga `ends_at` terlewati, lalu pastikan request stream (`/videos/{video}/stream`) mengembalikan status **403** dan halaman tonton mengarahkan kembali ke dashboard.

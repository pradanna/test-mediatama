# Task List — Agent BE

## Instruksi umum (baca sebelum mengerjakan tugas apa pun)
1. **Wajib baca [../plan.md](../plan.md)** sebelum mulai. Model data (§5), aturan bisnis (§6), dan kontrak route & props (§7) di sana adalah sumber kebenaran. Jangan mengubah nama route, nama komponen Inertia, atau struktur props tanpa persetujuan PM. Jika menemukan kontrak yang tidak bisa dijalankan, berhenti dan laporkan.
2. Kerjakan tugas **berurutan sesuai ID** kecuali dependensinya sudah terpenuhi.
3. Stack: Laravel 12, PHP ^8.2, MySQL, Inertia (server side `inertiajs/inertia-laravel`). **Jangan** memasang Sanctum, Breeze, Jetstream, Fortify, atau starter kit lain.
4. Bagian frontend (`resources/js/**`, `vite.config.js`, `package.json`) adalah milik **agent FE**. Jangan diubah. Pengecualian: `resources/views/app.blade.php` juga milik FE.
5. Validasi memakai **Form Request**. Pesan error dalam **Bahasa Indonesia** (lewat `messages()`/`attributes()` di Form Request).
6. Setiap tugas yang menambah perilaku wajib disertai **feature test** (PHPUnit, database test pakai `RefreshDatabase`). Jalankan `php artisan test` sebelum menyatakan selesai.
7. Setelah selesai: centang kriteria selesai, ubah `Status` menjadi `DONE`, lalu buat satu commit dengan format `BE-xx: <judul>`. **Commit hanya file milik BE**: jangan `git add -A` / `git add .`. Tambahkan per path (`git add app database routes config tests bootstrap docs/tasks/BE.md docs/milestones.md ...`) dan cek `git status` sebelum commit. Agent FE bekerja di folder yang sama secara paralel.
   **Aturan git:** semua commit dilakukan di branch **`develop`** (cek dengan `git branch --show-current` sebelum commit). **Dilarang** `git push` dalam bentuk apa pun, dilarang commit/merge ke `main`, dilarang membuat branch lain, dan dilarang mengubah remote. Push `develop` dan merge ke `main` (lewat GitHub) dilakukan oleh user.
8. **Dilarang memakai symlink** dalam bentuk apa pun (shared hosting tidak mendukungnya): jangan menjalankan `php artisan storage:link`, dan jangan memakai disk `public` untuk file yang di-upload. Semua file upload dilayani lewat controller.
9. **Ada 2 agent BE yang bekerja paralel** (lihat [Pembagian Lane BE](#pembagian-lane-be)). Kerjakan hanya task di lane-mu.
10. **Tidak perlu cek lewat browser** (aturan user 30 Nov): verifikasi cukup lewat feature test (`php artisan test`) dan `php artisan route:list`. Kriteria yang menyebut uji manual di browser diganti dengan test otomatis yang setara.

---

## Pembagian Lane BE

Dua agent BE bekerja bersamaan di folder dan branch `develop` yang sama.

| Lane | Agent | Urutan task | Pemilik file |
|---|---|---|---|
| **A** | BE-A (agent BE pertama) | BE-04 → BE-05 → BE-06 → BE-07 → BE-12 → BE-14 | `routes/web.php`, `database/seeders`, controller `Admin\Dashboard`, `Admin\Customer`, `Admin\Video`, `VideoStream`, Form Request milik task-nya, `config/*` |
| **B** | BE-B (agent BE kedua) | BE-08 → BE-09 → BE-10 → BE-11 → BE-13 → BE-15 | **`routes/access.php`** (baru), `app/Services/VideoAccessService.php`, controller `Admin\VideoRequest`, `Admin\VideoAccess`, `Customer\*`, Form Request milik task-nya |

**Aturan lane:**
1. **Langkah pertama BE-B (sebelum BE-08):** pindahkan route milik lane B dari `routes/web.php` ke file baru `routes/access.php`, yaitu grup admin `requests.*` dan `accesses.*`, serta seluruh grup customer (`dashboard`, `videos.request`, `videos.watch`, `requests.mine`). Prefix, nama route, dan middleware harus tetap sama. Muat file itu dari `routes/web.php` dengan `require __DIR__.'/access.php';`. Pastikan `php artisan route:list` tetap memuat semua nama route plan §7, lalu commit terpisah `BE-B: pisahkan route lane B ke routes/access.php` **sebelum** mengerjakan BE-08. BE-A **tidak boleh** mengubah `routes/web.php` sampai commit ini ada (cek `git log`). BE-04 tidak menyentuh route, jadi BE-A tetap bisa jalan.
2. Setelah itu **jangan mengubah file milik lane lain**. Jika butuh perubahan di file lane lain, berhenti dan laporkan ke PM.
3. `app/Services/VideoAccessService.php` milik lane B. Lane A hanya **memakai** method-nya (BE-06, BE-07, BE-12). Karena itu BE-06 baru boleh dimulai setelah BE-08 DONE. Jika BE-05 sudah selesai dan BE-08 belum, BE-A lanjut BE-07 dulu (bagian upload/update), lalu mengerjakan bagian hapus video dan BE-06 setelah BE-08 DONE.
4. Test: tulis test di file terpisah per task (`tests/Feature/<Fitur>Test.php`). Jika `php artisan test` gagal di file test milik lane lain, **jangan perbaiki**. Laporkan saja, dan pastikan test lane-mu sendiri lulus (`php artisan test --filter=<NamaTest>`).
5. Hanya BE-A yang boleh menjalankan `migrate:fresh` / `db:seed` ke MySQL. BE-B cukup memakai test (SQLite in-memory).
6. Sebelum mengedit file, baca ulang versinya yang terbaru (agent lain mungkin baru mengubahnya). Saat commit, `git add` hanya file yang kamu ubah. Update `Status` di file ini hanya untuk task-mu sendiri.

---

### [BE-01] Setup environment, git, dan konfigurasi
- Milestone: M0
- Status: DONE
- Bergantung pada: none
- Konteks: project masih skeleton dengan SQLite dan belum ada git.
- Yang dikerjakan:
  - `git init`, pastikan `.gitignore` mengabaikan `/vendor`, `/node_modules`, `.env`, `/storage/*.key`, `/public/build`, `/public/hot`, serta file di `storage/app/private/videos/*` (pertahankan direktorinya dengan `.gitignore` di dalamnya). Hapus `database/database.sqlite`.
  - `.env` dan `.env.example`: `DB_CONNECTION=mysql`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_DATABASE=test_mediatama`, `DB_USERNAME=root`, `DB_PASSWORD=`; `APP_NAME="Mediatama Video"`; `APP_TIMEZONE=Asia/Jakarta`; `APP_LOCALE=id`; `APP_FAKER_LOCALE=id_ID`; tambah `VIDEO_MAX_SIZE_MB=50`.
  - Pastikan `config/app.php` membaca `APP_TIMEZONE` dari env (`'timezone' => env('APP_TIMEZONE', 'Asia/Jakarta')`).
  - Buat `config/video.php`: `'max_size_mb' => (int) env('VIDEO_MAX_SIZE_MB', 50)`, `'disk' => 'local'`, `'directory' => 'videos'`, `'mimes' => ['mp4', 'webm']`.
  - Pastikan disk `local` di `config/filesystems.php` mengarah ke `storage_path('app/private')`.
  - `phpunit.xml`: test memakai SQLite in-memory (`DB_CONNECTION=sqlite`, `DB_DATABASE=:memory:`).
  - Commit awal **sebelum** FE-01 dikerjakan jika memungkinkan. Jika FE-01 sudah jalan duluan, commit tetap boleh mencakup file FE yang ada.
- Kriteria selesai:
  - [x] `php artisan migrate` berhasil ke MySQL.
  - [x] `php artisan tinker --execute="echo config('app.timezone').' '.config('video.max_size_mb');"` mencetak `Asia/Jakarta 50`.
  - [x] `php artisan test` jalan (test bawaan lulus).
  - [x] `git log` berisi commit awal.
- Di luar cakupan: perubahan frontend apa pun.

---

### [BE-02] Migration & model data inti
- Milestone: M1
- Status: DONE
- Bergantung pada: BE-01
- Konteks: 4 tabel inti sesuai plan §5.
- Yang dikerjakan:
  - Ubah migration `users` bawaan (karena belum production, edit langsung): tambah `phone` (nullable), `role` (enum `admin`,`customer`, default `customer`), dan `softDeletes()`.
  - Migration baru `videos` (dengan `softDeletes()`), `video_requests`, `video_accesses` persis sesuai plan §5, termasuk FK, aksi cascade, dan index. `video_requests` dan `video_accesses` **tanpa** soft delete.
  - `User` dan `Video` memakai trait `SoftDeletes`.
  - Relasi `user()`/`video()` di `VideoRequest` dan `VideoAccess` memakai `->withTrashed()` agar riwayat tetap bisa menampilkan data yang sudah dihapus (plan §6 no. 12).
  - Enum PHP: `App\Enums\UserRole` (`Admin='admin'`, `Customer='customer'`), `App\Enums\VideoRequestStatus` (`Pending`,`Approved`,`Rejected`).
  - Model + `$fillable` + `casts()`:
    - `User`: cast `role` → `UserRole`; helper `isAdmin()`, `isCustomer()`; scope `customers()`; relasi `videoRequests()`, `videoAccesses()`.
    - `Video`: relasi `uploader()`, `requests()`, `accesses()`.
    - `VideoRequest`: cast `status` → enum, `reviewed_at` datetime; relasi `user()`, `video()`, `reviewer()`, `access()` (hasOne).
    - `VideoAccess`: cast `starts_at`, `ends_at`, `revoked_at` datetime; relasi `user()`, `video()`, `request()`, `granter()`; scope `active()` (`revoked_at` null, `starts_at <= now`, `ends_at > now`); accessor/method `status()` mengembalikan `scheduled|active|expired|revoked`.
  - Factory untuk `Video`, `VideoRequest`, `VideoAccess`. `UserFactory` punya state `admin()` dan `customer()`.
- Kontrak: plan §5.
- Kriteria selesai:
  - [x] `php artisan migrate:fresh` berhasil di MySQL.
  - [x] Unit/feature test: scope `active()` hanya mengembalikan akses dalam rentang waktu dan yang belum dicabut (pakai `$this->travelTo()`).
  - [x] Test: soft delete user/video tetap menyimpan baris request & akses terkait, dan relasi `user`/`video` dari request/akses masih mengembalikan model yang sudah dihapus.
- Di luar cakupan: controller, route.

---

### [BE-03] Autentikasi, middleware role, dan shared props
- Milestone: M1
- Status: DONE
- Bergantung pada: BE-02
- Konteks: login session biasa tanpa register. Redirect berdasarkan role.
- Yang dikerjakan:
  - `App\Http\Controllers\Auth\LoginController`: `create()` → `Inertia::render('Auth/Login')`; `store(LoginRequest)` → `Auth::attempt` dengan `remember`, regenerate session, lalu redirect: admin → `route('admin.dashboard')`, customer → `route('dashboard')`. Jika gagal, kembalikan error validasi pada field `email` dengan pesan "Email atau password salah."; `destroy()` → logout, invalidate, regenerate token, lalu redirect ke `login`.
  - Rate limit login: maksimal 5 percobaan per menit per email+IP (`RateLimiter`).
  - Middleware `App\Http\Middleware\EnsureRole` dengan alias `role` di `bootstrap/app.php`. Pemakaian: `role:admin` / `role:customer`, dan role yang tidak cocok mendapat `abort(403)`.
  - Middleware `guest` diarahkan ke dashboard sesuai role (`redirectUsersTo` di `bootstrap/app.php`). Tamu diarahkan ke `login`.
  - Route `/`: tamu → `login`, admin → `admin.dashboard`, customer → `dashboard`.
  - Pastikan middleware `HandleInertiaRequests` terdaftar di grup `web` dengan `rootView = 'app'`. `share()`: `auth.user` (`id,name,email,role` atau null), `flash.success`, `flash.error` dari session.
  - Daftarkan **semua** route di plan §7 sekarang, dengan grup middleware yang benar. Controller yang belum dibuat boleh berupa stub yang merender page-nya dengan props kosong/dummy, supaya FE bisa langsung bekerja.
- Kontrak: plan §7 bagian Auth dan Shared props.
- Kriteria selesai:
  - [x] Test: login admin → redirect `/admin`; login customer → `/dashboard`; password salah → error di field `email`.
  - [x] Test: customer mengakses `/admin` → 403; admin mengakses `/dashboard` → 403; tamu ke `/admin` → redirect `/login`.
  - [x] Test: logout menghapus sesi.
  - [x] Test: customer yang di-soft-delete tidak bisa login, dan sesi yang sedang aktif menjadi tamu pada request berikutnya (redirect `/login`).
  - [x] `php artisan route:list` memuat semua nama route di plan §7.
- Di luar cakupan: register, reset password, verifikasi email.

---

### [BE-04] Seeder akun demo
- Milestone: M1
- Status: DONE
- Bergantung pada: BE-02
- Yang dikerjakan:
  - `DatabaseSeeder`: admin `Admin Mediatama` / `admin@mediatama.test`; customer `Budi Santoso` / `budi@mediatama.test`, `Sari Wulandari` / `sari@mediatama.test`. Semua password `password`. Pakai `updateOrCreate` agar idempotent.
- Kriteria selesai:
  - [x] `php artisan migrate:fresh --seed` menghasilkan 3 user dengan role yang benar.
  - [x] Ketiga akun bisa login lewat `/login`.

---

### [BE-05] Dashboard admin (statistik)
- Milestone: M2
- Status: DONE
- Bergantung pada: BE-03
- Yang dikerjakan: `Admin\DashboardController` → `Admin/Dashboard` dengan `stats: {customers, videos, pending_requests, active_accesses}`.
- Kriteria selesai:
  - [x] Test: angka statistik sesuai data factory.

---

### [BE-06] CRUD customer
- Milestone: M2
- Status: DONE
- Bergantung pada: BE-03, BE-08
- Yang dikerjakan:
  - `Admin\CustomerController` (resource tanpa `show`). Query hanya user role `customer`. Route model binding `{customer}` → `User`, dan role non-customer → 404.
  - `index`: search pada `name`/`email` (`?search=`), urut terbaru, paginate 10, `withQueryString()`. Props: `customers` (field sesuai plan §7) dan `filters.search`.
  - `StoreCustomerRequest`: `name` required max 100; `email` required email unique; `phone` nullable max 20; `password` required min 8. `UpdateCustomerRequest`: sama, tetapi email unique kecuali dirinya sendiri dan `password` nullable min 8 (kosong = tidak diubah).
  - Role selalu dipaksa `customer` (abaikan input role).
  - `email` unique memakai aturan `unique:users,email` biasa (ikut memeriksa baris yang sudah di-soft-delete). Pesan: "Email sudah digunakan."
  - `destroy` = **soft delete** dalam `DB::transaction` sesuai plan §6 no. 10: cabut akses `scheduled`/`active` (`revoked_at = now`) dan ubah request `pending` menjadi `rejected` dengan `admin_note` "Customer dihapus oleh admin.". Pakai method `VideoAccessService::closeOpenAccessFor()` dari BE-08 (jangan menulis logika cabut/tolak sendiri).
  - Flash: "Customer berhasil ditambahkan/diperbarui/dihapus."
- Kontrak: plan §7 Admin customers.
- Kriteria selesai:
  - [x] Test create/update/delete + validasi email duplikat.
  - [x] Test update tanpa password tidak mengubah password.
  - [x] Test search memfilter hasil.
  - [x] Test akun admin tidak bisa diedit/dihapus lewat route customer (404).
  - [x] Test hapus: customer ter-soft-delete (`assertSoftDeleted`), aksesnya dicabut, request pending-nya menjadi rejected, tidak muncul di index, dan email-nya tidak bisa dipakai customer baru.

---

### [BE-07] CRUD video dengan upload ke private storage
- Milestone: M2
- Status: DONE
- Bergantung pada: BE-03
- Konteks: video di-upload (bukan URL) dan disimpan private (plan §2).
- Yang dikerjakan:
  - `Admin\VideoController` (resource tanpa `show`).
  - `StoreVideoRequest`: `title` required max 150; `description` nullable max 2000; `file` required `file`, `mimes:` dari `config('video.mimes')`, `max:` = `config('video.max_size_mb') * 1024`. Pada `UpdateVideoRequest`, `file` bersifat nullable.
  - Simpan dengan `$file->store(config('video.directory'), config('video.disk'))`, lalu isi `file_path`, `original_name`, `mime_type`, `size`, `uploaded_by`.
  - Update dengan file baru: simpan yang baru, hapus file lama **setelah** DB tersimpan.
  - Delete = **soft delete** dalam `DB::transaction` sesuai plan §6 no. 8: cabut akses `scheduled`/`active` dan ubah request `pending` menjadi `rejected` dengan `admin_note` "Video dihapus oleh admin." (pakai `VideoAccessService::closeOpenAccessFor()` dari BE-08). **File fisik tidak dihapus.**
  - `index` props: `videos` paginate 10 (field plan §7, `stream_url = route('videos.stream', $video)`). `create`/`edit` props `max_size_mb`.
  - Flash: "Video berhasil diunggah/diperbarui/dihapus."
- Kontrak: plan §7 Admin videos. Update memakai `POST` + `_method=PUT` (multipart).
- Kriteria selesai:
  - [x] Test (`Storage::fake('local')`, `UploadedFile::fake()->create('a.mp4', 1000, 'video/mp4')`): file tersimpan di `videos/`, record benar.
  - [x] Test: file > batas ditolak, file non-video ditolak.
  - [x] Test: ganti file menghapus file lama.
  - [x] Test: hapus video → `assertSoftDeleted`, file **masih ada**, akses dicabut, request pending menjadi rejected, video tidak muncul di index.
  - [x] File **tidak** bisa diakses lewat URL publik (`/storage/...`).

---

### [BE-08] Service status akses
- Milestone: M3
- Status: DONE
- Bergantung pada: BE-02
- Konteks: status `none|pending|rejected|scheduled|active|expired` dipakai di beberapa tempat (dashboard customer, validasi request, stream). Logikanya harus ada di **satu tempat**.
- Yang dikerjakan:
  - `App\Services\VideoAccessService`:
    - `statusFor(User $user, Video $video): array` → `['status' => ..., 'starts_at' => ?Carbon, 'ends_at' => ?Carbon]` sesuai tabel plan §6. Urutan prioritas: `active` > `scheduled` > `pending` > `expired`/`rejected` (yang lebih baru di antara akses terakhir dan request terakhir) > `none`.
    - `statusesFor(User $user, Collection $videos): array` keyed by video_id, **tanpa N+1** (maksimal 2 query tambahan).
    - `canWatch(User $user, Video $video): bool` (admin selalu true).
    - `canRequest(User $user, Video $video): bool` → true jika status ∈ `none|rejected|expired`.
    - `closeOpenAccessFor(User|Video $subject, string $note): void` → untuk customer/video yang dihapus: cabut semua akses `scheduled`/`active` (`revoked_at = now`) dan ubah semua request `pending` menjadi `rejected` dengan `admin_note = $note`, `reviewed_at = now`, `reviewed_by = auth()->id()`. Dipanggil di dalam transaction oleh BE-06 dan BE-07.
- Kriteria selesai:
  - [x] Unit test setiap status, termasuk akses yang dicabut (→ `expired`) dan pergantian waktu dengan `travelTo` (scheduled → active → expired).
  - [x] Test `statusesFor` untuk 10 video tidak memicu N+1 (`DB::enableQueryLog`, jumlah query ≤ 3).

---

### [BE-09] Customer membuat request akses
- Milestone: M3
- Status: DONE
- Bergantung pada: BE-08
- Yang dikerjakan:
  - `Customer\VideoRequestController@store` (`POST /videos/{video}/request`, body `message` nullable max 500).
  - Jika `canRequest` false: redirect back + flash error "Anda sudah memiliki permintaan atau akses aktif untuk video ini."
  - Sukses: buat `video_requests` status `pending`, flash "Permintaan akses terkirim."
  - Gunakan lock/transaction agar double-submit tidak membuat 2 request pending.
- Kriteria selesai:
  - [x] Test: request sukses saat status `none`, `rejected`, `expired`.
  - [x] Test: ditolak saat `pending`, `scheduled`, `active`.
  - [x] Test: admin tidak bisa mengakses route ini (403).

---

### [BE-10] Admin approve / reject request
- Milestone: M3
- Status: DONE
- Bergantung pada: BE-08
- Yang dikerjakan:
  - `Admin\VideoRequestController`: `index` (filter `?status=pending|approved|rejected|all`, default `pending`, eager load relasi `withTrashed`, paginate 10, `customer`/`video` di props berisi `deleted: bool` sesuai plan §7), `approve`, `reject`.
  - Approve ditolak (flash error) jika customer atau video-nya sudah dihapus.
  - `ApproveRequest`: `starts_at` required date; `ends_at` required date `after:starts_at` `after:now`; `admin_note` nullable max 500. Input format `Y-m-d\TH:i` ditafsirkan di `APP_TIMEZONE`.
  - `approve`: hanya boleh untuk request `pending` (selain itu flash error). Dalam `DB::transaction`: update request (`approved`, `reviewed_by`, `reviewed_at`, `admin_note`) dan buat `video_accesses` (`video_request_id` diisi, `granted_by`).
  - `reject`: hanya untuk `pending`; set `rejected` + note.
  - Flash: "Permintaan disetujui." / "Permintaan ditolak."
- Kontrak: plan §7 Admin requests. Tanggal di props dalam ISO 8601 (`toIso8601String()`).
- Kriteria selesai:
  - [x] Test approve membuat akses dengan rentang yang benar dan request menjadi approved.
  - [x] Test validasi `ends_at <= starts_at` dan `ends_at` di masa lalu ditolak.
  - [x] Test approve/reject request yang bukan pending ditolak.
  - [x] Test filter status.

---

### [BE-11] Admin grant langsung & revoke akses
- Milestone: M3
- Status: DONE
- Bergantung pada: BE-08
- Yang dikerjakan:
  - `Admin\VideoAccessController`: `index` (paginate 10, terbaru, field plan §7 termasuk `deleted`, `status` dari `VideoAccess::status()`; plus `customers` & `videos` **yang belum dihapus** untuk dropdown), `store`, `revoke`.
  - `GrantAccessRequest`: `user_id` → `Rule::exists('users','id')->where('role','customer')->whereNull('deleted_at')`; `video_id` → `Rule::exists('videos','id')->whereNull('deleted_at')`; `starts_at`/`ends_at` dengan aturan sama seperti BE-10.
  - `store`: tolak jika customer sudah punya akses `scheduled`/`active` untuk video itu. Jika ada request `pending` untuk pasangan yang sama, tandai `approved` dan tautkan (plan §6 no. 4).
  - `revoke`: set `revoked_at = now()` jika belum dicabut dan belum expired.
- Kriteria selesai:
  - [x] Test grant tanpa request; grant yang otomatis meng-approve request pending.
  - [x] Test grant ganda ditolak.
  - [x] Test revoke membuat `canWatch` false.

---

### [BE-12] Route stream video terproteksi
- Milestone: M3
- Status: DONE
- Bergantung pada: BE-07, BE-08
- Konteks: inti keamanan. Setiap request file (termasuk Range) harus dicek.
- Yang dikerjakan:
  - `VideoStreamController` (`GET /videos/{video}/stream`, middleware `auth`): jika `!canWatch` → `abort(403)`. Jika file hilang → 404.
  - Return `response()->file(Storage::disk(...)->path($video->file_path), ['Content-Type' => $video->mime_type, 'Cache-Control' => 'private, no-store'])`. `BinaryFileResponse` sudah menangani `Range` / `206 Partial Content`.
  - Pastikan tidak ada middleware/session lock yang membuat request Range paralel lambat (session driver `database`/`file` tidak memblokir; cukup dicek).
- Kriteria selesai:
  - [x] Test: admin 200; customer akses aktif 200; customer tanpa akses / scheduled / expired / revoked 403; tamu → redirect login; video yang di-soft-delete → 404.
  - [x] Test: header `Range: bytes=0-99` → status 206 dengan `Content-Range`.
  - [ ] Seek tercakup oleh test Range 206 (tanpa uji browser).

---

### [BE-13] Halaman customer: dashboard, tonton, riwayat
- Milestone: M4
- Status: DONE
- Bergantung pada: BE-08, BE-12
- Yang dikerjakan:
  - `Customer\DashboardController` → `Customer/Dashboard` dengan `videos` (semua video, terbaru dulu) + `access_status`, `starts_at`, `ends_at` dari `statusesFor`.
  - `Customer\WatchController` → `Customer/Watch` dengan `video`, `stream_url`, `ends_at`, `server_now`. Jika `!canWatch`, redirect `dashboard` + flash error "Akses video ini tidak aktif. Silakan ajukan permintaan."
  - `Customer\MyRequestController` → `Customer/Requests` (riwayat milik user sendiri, paginate 10, field plan §7; video `withTrashed` + `deleted`).
  - Dashboard hanya berisi video yang belum dihapus. Watch untuk video terhapus → 404.
  - Ganti semua stub dari BE-03 dengan implementasi asli.
- Kontrak: plan §7 Customer.
- Kriteria selesai:
  - [x] Test props dashboard memuat status yang benar untuk beberapa skenario.
  - [x] Test watch redirect saat tidak aktif; 200 saat aktif.
  - [x] Test customer hanya melihat request miliknya.

---

### [BE-14] Dokumentasi, dump database, dan publikasi
- Milestone: M4
- Status: TODO
- Bergantung pada: semua tugas BE & FE M0–M4 selesai (termasuk BE-18 & FE-18, agar dump SQL memuat kolom `tour_completed_at`)
- Yang dikerjakan:
  - `README.md` (Bahasa Indonesia): deskripsi, fitur per role, stack, diagram/daftar 4 tabel, cara install (clone, `composer install`, `npm install && npm run build`, `.env`, `key:generate`, **opsi A** `migrate --seed` / **opsi B** import `database/database.sql`), akun demo, alur penggunaan sesuai brief 5.c, dan catatan konfigurasi `VIDEO_MAX_SIZE_MB` + `upload_max_filesize`/`post_max_size`.
  - **Bertahap:** bagian README boleh dikerjakan lebih dulu (commit `BE-14: README`). Dump SQL, penghapusan halaman dev, dan cek akhir dikerjakan setelah semua task FE DONE.
  - Hapus route `/dev/components` dari `routes/web.php` dan file `resources/js/Pages/Dev/Components.jsx` (pengecualian izin menyentuh file FE, disetujui PM). Pastikan `npm run build` tetap sukses.
  - `database/database.sql`: `mysqldump` dari `migrate:fresh --seed` (struktur + data, tanpa `DEFINER`).
  - Jalankan `php artisan test` (semua lulus) dan `npm run build` (sukses).
  - Commit semua hasil ke `develop`. **Jangan push dan jangan merge ke `main`.** Laporkan ke PM bahwa `develop` siap. User yang push `develop` ke `origin` (`github.com/pradanna/test-mediatama`) dan menggabungkannya ke `main` lewat GitHub.
- Kriteria selesai:
  - [ ] Clone bersih + ikuti README → aplikasi jalan.
  - [ ] Import `database.sql` ke DB kosong → login akun demo berhasil.
  - [ ] Semua hasil ter-commit di `develop`, dan tidak ada `.env` / `vendor` / `node_modules` / file video yang ter-track (`git ls-files`).

---

### [BE-15] Panduan deploy shared hosting
- Milestone: M5 (opsional)
- Status: DONE
- Bergantung pada: BE-14
- Yang dikerjakan: tulis `docs/deploy.md`:
  - Struktur **tanpa symlink**: folder project (mis. `~/mediatama-app`) di luar `public_html`. **Salin** isi `public/` (termasuk `build/`, `.htaccess`, `index.php`) ke `public_html`. Di `public_html/index.php` ubah path `__DIR__.'/../vendor/autoload.php'`, `__DIR__.'/../bootstrap/app.php'`, dan `maintenance.php` agar menunjuk ke `~/mediatama-app`, lalu tambahkan `$app->usePublicPath(__DIR__);` setelah `$app` dibuat agar `public_path()` dan manifest Vite membaca `public_html`. Alternatif yang lebih sederhana: subdomain/domain yang document root-nya bisa diarahkan ke folder `public/` lewat cPanel (bukan symlink).
  - Catatan: setiap kali `npm run build` ulang, salin ulang `public/build` ke `public_html/build`.
  - Build asset di lokal (`npm run build`) lalu upload `public/build` (hosting biasanya tanpa Node).
  - `composer install --no-dev --optimize-autoloader` (lokal jika hosting tanpa SSH, lalu upload `vendor`).
  - `.env` produksi: `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL`, kredensial DB, `VIDEO_MAX_SIZE_MB` sesuai limit.
  - Import `database.sql` via phpMyAdmin.
  - Pengaturan PHP di cPanel (MultiPHP INI Editor): `upload_max_filesize`, `post_max_size` (> upload), `max_execution_time`, `max_input_time`, `memory_limit`.
  - Permission `storage/` dan `bootstrap/cache` writable. **Jangan** menjalankan `storage:link` atau membuat symlink apa pun.
  - `php artisan config:cache route:cache view:cache` (atau lewat route sementara jika tanpa SSH, lalu hapus).
  - Checklist verifikasi: login, upload video sebesar batas, tonton + seek, akses kedaluwarsa → 403.
- Kriteria selesai:
  - [ ] User berhasil deploy dengan mengikuti dokumen ini.

---

### [BE-16] Filter akses per customer
- Milestone: M3
- Lane: **B**
- Status: DONE
- Bergantung pada: BE-11
- Konteks: menu admin dikelompokkan, dan daftar customer mendapat aksi "Lihat akses" yang membuka halaman Akses terfilter (plan §7 + changelog 30 Nov).
- Yang dikerjakan:
  - `Admin\VideoAccessController@index` menerima query opsional `?customer=<id>`. Jika diisi, hanya akses milik user itu yang ditampilkan (cari dengan `withTrashed`, dan id yang bukan customer/tidak ada → abaikan filter).
  - Props tambahan: `filters.customer` (int|null) dan `filtered_customer` (`{id, name, deleted}` atau null).
  - Paginasi mempertahankan query (`withQueryString()`).
- Kriteria selesai:
  - [x] Test: filter hanya menampilkan akses customer tersebut; tanpa filter tetap menampilkan semua.
  - [x] Test: customer yang sudah di-soft-delete tetap bisa difilter (`filtered_customer.deleted = true`).
  - [x] Test: id tidak valid → props `filters.customer = null`, semua akses tampil.

---

### [BE-17] Test end-to-end alur brief + perapian pesan
- Milestone: M4
- Lane: **B**
- Status: DONE
- Bergantung pada: BE-13, BE-16
- Konteks: memastikan alur brief 5.c (a–e) berjalan utuh dalam satu skenario, sebagai bukti untuk reviewer.
- Yang dikerjakan:
  - `tests/Feature/BriefFlowTest.php`, satu test berurutan dengan `travelTo`:
    1. Admin login → membuat customer (POST `admin.customers.store`) dan meng-upload video (`Storage::fake`).
    2. Customer login → dashboard menunjukkan `access_status = none` → POST `videos.request` → status `pending`.
    3. Admin approve dengan `starts_at = now+1 jam`, `ends_at = now+3 jam` → status customer `scheduled`, dan stream 403.
    4. `travelTo(+2 jam)` → status `active`, halaman watch 200, stream 200 + Range 206.
    5. `travelTo(+4 jam)` → status `expired`, watch redirect ke dashboard, stream 403.
    6. Customer request ulang → `pending` lagi → admin reject → `rejected` → customer bisa request lagi.
  - Perapian pesan validasi tanggal (`ApproveRequest`, `GrantAccessRequest`): `ends_at.after` untuk `after:now` harus berbunyi "Waktu selesai harus setelah waktu sekarang.", dan untuk `after:starts_at` "Waktu selesai harus setelah waktu mulai." (pisahkan rule menjadi dua `after` atau gunakan closure/`Rule`, dan pastikan tidak ada kata bahasa Inggris "now" di pesan).
- Kriteria selesai:
  - [x] `php artisan test --filter=BriefFlowTest` lulus.
  - [x] Test pesan validasi bahasa Indonesia untuk kedua kasus.

---

### [BE-18] Data onboarding tour
- Milestone: M4
- Lane: **B**
- Status: DONE
- Bergantung pada: BE-03
- Konteks: onboarding tour untuk user baru (plan §2, §5, §7 + changelog 30 Nov).
- Yang dikerjakan:
  - Migration **baru** (jangan edit migration lama): tambah `users.tour_completed_at` datetime nullable setelah `password`. Tambahkan juga ke cast `datetime` di model `User`.
  - `HandleInertiaRequests`: tambahkan `tour_completed` (`bool`, `tour_completed_at !== null`) ke `auth.user`.
  - Route `POST /tour/complete` (nama `tour.complete`, middleware `auth`, file `routes/web.php`; izin PM karena BE-A sedang idle) → `TourController@complete`: isi `tour_completed_at = now()` **hanya jika masih null**, lalu `return back();`.
  - Seeder: akun demo dibiarkan `tour_completed_at = null` agar reviewer melihat tour saat login pertama. `updateOrCreate` tidak boleh mereset kolom ini untuk user yang sudah ada.
- Kriteria selesai:
  - [x] Test: user baru → `auth.user.tour_completed = false`. Setelah POST `/tour/complete` → `true`, dan `tour_completed_at` tidak berubah saat dipanggil kedua kali.
  - [x] Test: tamu → redirect `/login`.
  - [x] `php artisan migrate` berjalan di MySQL tanpa `migrate:fresh`.

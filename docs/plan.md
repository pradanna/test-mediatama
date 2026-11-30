# Plan — Sistem Perizinan Menonton Video

**Status: FINAL** (disetujui user 30 Nov 2026)

Sumber kebutuhan: [brief.txt](brief.txt)

---

## 1. Ringkasan
Web untuk mengatur izin menonton video. Admin mengelola data customer dan video (file video di-upload, bukan link). Customer meminta akses ke video. Admin menyetujui permintaan dengan **rentang waktu (mulai–selesai)**. Customer hanya bisa menonton video selama rentang itu, dan setelah waktunya habis bisa meminta akses lagi.

## 2. Keputusan teknis (sudah disepakati)
| Hal | Keputusan |
|---|---|
| Backend | Laravel 12 (PHP ^8.2) |
| Frontend | Inertia.js + **React (JavaScript/JSX)** + Tailwind CSS 4, Vite. Paket Vue yang sekarang terpasang **diganti** ke React. |
| Auth | **Session auth bawaan Laravel** (guard `web`), dibuat manual tanpa Sanctum dan tanpa starter kit. Tidak ada halaman register publik. |
| Database | **MySQL**. Repo menyertakan migration + seeder **dan** file dump `database/database.sql`. |
| Penyimpanan video | **Private disk** (`storage/app/private/videos`), diputar lewat route stream yang mengecek akses di setiap request. Tidak memakai `storage:link`. |
| Waktu akses | Admin menentukan **`starts_at` dan `ends_at`** (tanggal + jam). |
| Target hosting | Shared hosting (lihat Milestone M5). |
| Symlink | **Dilarang.** Shared hosting tidak mendukung symlink: tanpa `php artisan storage:link`, tanpa `public/storage`, dan tanpa symlink `public_html` → `public`. File yang perlu diakses publik harus diletakkan langsung di `public/`. File privat (video) dilayani lewat controller. |
| Onboarding tour | **driver.js** (MIT, ringan): satu-satunya pengecualian aturan "tanpa library UI". Status selesai disimpan di DB (`users.tour_completed_at`). |

## 3. Asumsi default (koreksi jika tidak sesuai)
1. Bahasa UI: **Bahasa Indonesia**.
2. Timezone aplikasi: **Asia/Jakarta** (`APP_TIMEZONE`).
3. Format video: **mp4 dan webm**. Ukuran maksimal ditentukan lewat env `VIDEO_MAX_SIZE_MB` (default **50**), lalu disesuaikan dengan limit upload hosting.
4. Tidak memakai component library UI: cukup Tailwind dan beberapa komponen sederhana buatan sendiri.
5. Admin juga bisa **memberi akses langsung tanpa request** dan **mencabut akses** (brief poin 3: "bisa memberi akses customer menonton video").
6. Customer bisa melihat **daftar semua video** (judul + deskripsi), tetapi hanya bisa memutar video yang aksesnya sedang aktif.
7. Hanya ada satu akun admin dari seeder. Admin tidak mengelola admin lain.
8. Customer bisa mengubah password sendiri? → **Tidak** (di luar scope, admin yang mengatur).

## 4. Di luar scope
- Register publik, lupa password / reset via email, verifikasi email.
- Sanctum / REST API.
- Notifikasi email/WA.
- Transcoding, thumbnail otomatis, atau streaming HLS.
- Kategori video, pencarian lanjutan, dan laporan statistik tontonan (termasuk tabel log tontonan `video_views`).
- UI restore / force delete untuk data yang di-soft-delete.

---

## 5. Model data (4 tabel inti)
Tabel bawaan Laravel (`sessions`, `cache`, `jobs`, `password_reset_tokens`) tetap ada, tetapi tidak dihitung sebagai tabel inti.

### `users`
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| name | string | |
| email | string unique | dipakai untuk login |
| phone | string nullable | |
| role | enum(`admin`,`customer`) | default `customer` |
| password | string | hashed |
| tour_completed_at | datetime nullable | kapan user menyelesaikan/melewati onboarding tour; `null` = user baru |
| timestamps | | |
| deleted_at | datetime nullable | **soft delete** |

### `videos`
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| title | string | |
| description | text nullable | |
| file_path | string | path relatif di disk `local` (private) |
| original_name | string | nama file asli |
| mime_type | string | |
| size | unsigned bigint | byte |
| uploaded_by | FK users | admin yang meng-upload |
| timestamps | | |
| deleted_at | datetime nullable | **soft delete** |

### `video_requests` — permintaan akses dari customer
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| user_id | FK users, cascade delete | customer |
| video_id | FK videos, cascade delete | |
| status | enum(`pending`,`approved`,`rejected`) | default `pending` |
| message | text nullable | pesan dari customer |
| admin_note | text nullable | alasan tolak / catatan |
| reviewed_by | FK users nullable | admin |
| reviewed_at | datetime nullable | |
| timestamps | | |

### `video_accesses` — izin menonton yang berlaku
| Kolom | Tipe | Catatan |
|---|---|---|
| id | bigint PK | |
| user_id | FK users, cascade delete | customer |
| video_id | FK videos, cascade delete | |
| video_request_id | FK video_requests nullable, null on delete | null jika admin memberi akses langsung |
| starts_at | datetime | |
| ends_at | datetime | harus > starts_at |
| granted_by | FK users | admin |
| revoked_at | datetime nullable | diisi saat admin mencabut akses |
| timestamps | | |

Index: `video_accesses(user_id, video_id, ends_at)`, `video_requests(user_id, video_id, status)`.

### Relasi
```
users ──< video_requests >── videos
  │            │ 1 : 0..1       │
  └──────< video_accesses >─────┘
```
- `video_accesses.video_request_id` → `video_requests.id` (nullable). Terisi jika akses berasal dari approve request, `null` jika admin memberi akses langsung. Satu request menghasilkan paling banyak satu akses.
- `users` dan `videos` memakai **soft delete**. `video_requests` dan `video_accesses` **tidak** di-soft-delete: riwayat tetap tersimpan. Aksi `cascade` pada FK hanya berlaku jika terjadi force delete (tidak disediakan di UI).

---

## 6. Aturan bisnis
**Status akses** satu customer untuk satu video, dihitung dari akses terbaru (`revoked_at` null) dan request terbaru:

| Status | Kondisi | Customer bisa |
|---|---|---|
| `none` | belum pernah ada request/akses | Request akses |
| `pending` | ada request `pending` | Menunggu (tidak bisa request lagi) |
| `rejected` | request terakhir ditolak, tidak ada akses aktif/terjadwal | Request ulang |
| `scheduled` | ada akses dengan `now < starts_at` | Menunggu, lihat jadwal |
| `active` | ada akses dengan `starts_at <= now < ends_at` | **Menonton**, lihat sisa waktu |
| `expired` | akses terakhir `ends_at <= now` atau dicabut | **Request ulang** |

Aturan lain:
1. Customer **tidak bisa** membuat request baru jika masih ada request `pending` atau akses `scheduled`/`active` untuk video itu (validasi di BE dan tombol disembunyikan di FE).
2. **Approve**: admin mengisi `starts_at` dan `ends_at` (wajib, `ends_at > starts_at`, `ends_at > now`). Hasilnya request menjadi `approved` dan satu baris `video_accesses` dibuat, dalam satu DB transaction.
3. **Reject**: `admin_note` opsional. Status request menjadi `rejected`.
4. **Grant langsung**: admin memilih customer, video, `starts_at`, dan `ends_at`, lalu satu baris `video_accesses` dibuat dengan `video_request_id = null`. Jika ada request `pending` untuk pasangan itu, request tersebut otomatis menjadi `approved`.
5. **Revoke**: `revoked_at = now`. Akses langsung berhenti.
6. **Stream** (`/videos/{video}/stream`): admin selalu boleh. Customer hanya boleh jika status `active`, selain itu **403**. Pengecekan dilakukan di setiap request, termasuk request Range, sehingga video berhenti bisa dimuat setelah `ends_at`.
7. Halaman tonton menampilkan hitung mundur. Saat waktu habis, player dihentikan dan customer diarahkan ke dashboard dengan pesan "Akses berakhir, silakan request ulang".
8. **Hapus video (soft delete)**, dalam satu transaction: video di-soft-delete, akses `scheduled`/`active` untuk video itu dicabut (`revoked_at = now`), dan request `pending` menjadi `rejected` dengan `admin_note = "Video dihapus oleh admin."`. File fisik **tidak** dihapus. Video terhapus tidak muncul di katalog customer, dan route stream/watch mengembalikan 404.
9. **Update video**: judul/deskripsi bisa diubah. File boleh diganti (opsional); jika diganti, file lama dihapus.
10. **Hapus customer (soft delete)**, dalam satu transaction: customer di-soft-delete, semua akses `scheduled`/`active` miliknya dicabut, dan request `pending` menjadi `rejected` dengan `admin_note = "Customer dihapus oleh admin."`. Customer terhapus tidak bisa login, dan sesi yang sedang aktif otomatis tidak berlaku lagi. Email-nya tetap terpakai (tidak bisa dipakai customer baru). Admin tidak bisa dihapus lewat menu customer.
11. Semua route customer/admin dilindungi middleware `auth` + `role:<role>`. Jika role salah: 403.
12. Daftar request & akses (admin) serta riwayat request (customer) tetap menampilkan customer/video yang sudah dihapus (relasi `withTrashed`) dengan penanda `deleted: true`. Pilihan customer/video di form grant hanya berisi data yang belum dihapus.

---

## 7. Kontrak Route & Halaman (dipakai BE dan FE)
Semua halaman dirender lewat `Inertia::render('<Komponen>', props)`. Nama komponen = path file di `resources/js/Pages/`.

### Shared props (`HandleInertiaRequests`)
```js
auth: { user: { id, name, email, role, tour_completed: boolean } | null }
flash: { success: string|null, error: string|null }
```

### Auth
| Method | URL | Nama route | Keterangan |
|---|---|---|---|
| GET | `/login` | `login` | Page `Auth/Login` |
| POST | `/login` | `login.store` | body `{email, password, remember}`. Sukses: admin → `admin.dashboard`, customer → `dashboard` |
| POST | `/logout` | `logout` | |
| POST | `/tour/complete` | `tour.complete` | middleware `auth`. Mengisi `tour_completed_at = now()` jika masih null (idempotent), lalu `back()` |
| GET | `/` | — | redirect ke `login` atau dashboard sesuai role |

### Admin (prefix `/admin`, middleware `auth`, `role:admin`)
| Method | URL | Nama route | Page / Body |
|---|---|---|---|
| GET | `/admin` | `admin.dashboard` | `Admin/Dashboard` — props `stats: {customers, videos, pending_requests, active_accesses}` |
| GET | `/admin/customers` | `admin.customers.index` | `Admin/Customers/Index` — `customers` (paginated: id, name, email, phone, created_at), `filters.search` |
| GET | `/admin/customers/create` | `admin.customers.create` | `Admin/Customers/Form` — `customer: null` |
| POST | `/admin/customers` | `admin.customers.store` | `{name, email, phone?, password}` |
| GET | `/admin/customers/{customer}/edit` | `admin.customers.edit` | `Admin/Customers/Form` — `customer` |
| PUT | `/admin/customers/{customer}` | `admin.customers.update` | `{name, email, phone?, password?}` (password kosong = tidak diubah) |
| DELETE | `/admin/customers/{customer}` | `admin.customers.destroy` | |
| GET | `/admin/videos` | `admin.videos.index` | `Admin/Videos/Index` — `videos` (paginated: id, title, size, created_at, stream_url) |
| GET | `/admin/videos/create` | `admin.videos.create` | `Admin/Videos/Form` — `video: null`, `max_size_mb` |
| POST | `/admin/videos` | `admin.videos.store` | multipart `{title, description?, file}` |
| GET | `/admin/videos/{video}/edit` | `admin.videos.edit` | `Admin/Videos/Form` — `video`, `max_size_mb` |
| POST | `/admin/videos/{video}` (+`_method=PUT`) | `admin.videos.update` | multipart `{title, description?, file?}` |
| DELETE | `/admin/videos/{video}` | `admin.videos.destroy` | |
| GET | `/admin/requests` | `admin.requests.index` | `Admin/Requests/Index` — `requests` (paginated: id, customer{id,name,deleted}, video{id,title,deleted}, status, message, admin_note, created_at, reviewed_at), `filters.status` (default `pending`) |
| POST | `/admin/requests/{videoRequest}/approve` | `admin.requests.approve` | `{starts_at, ends_at, admin_note?}` |
| POST | `/admin/requests/{videoRequest}/reject` | `admin.requests.reject` | `{admin_note?}` |
| GET | `/admin/accesses` | `admin.accesses.index` | `Admin/Accesses/Index` — `accesses` (paginated: id, customer{id,name,deleted}, video{id,title,deleted}, starts_at, ends_at, revoked_at, status), `customers` & `videos` (id+nama untuk form grant), `filters.customer` (id atau null), `filtered_customer` ({id,name,deleted} atau null). Query opsional `?customer=<id>` memfilter akses milik satu customer (termasuk customer terhapus). |
| POST | `/admin/accesses` | `admin.accesses.store` | `{user_id, video_id, starts_at, ends_at}` |
| POST | `/admin/accesses/{access}/revoke` | `admin.accesses.revoke` | |

### Customer (middleware `auth`, `role:customer`)
| Method | URL | Nama route | Page / Body |
|---|---|---|---|
| GET | `/dashboard` | `dashboard` | `Customer/Dashboard` — `videos: [{id, title, description, access_status, starts_at, ends_at}]` (`access_status` sesuai tabel §6) |
| POST | `/videos/{video}/request` | `videos.request` | `{message?}` |
| GET | `/videos/{video}/watch` | `videos.watch` | `Customer/Watch` — `video{id,title,description}`, `stream_url`, `ends_at`, `server_now`. Jika tidak aktif: redirect `dashboard` + flash error |
| GET | `/my-requests` | `requests.mine` | `Customer/Requests` — riwayat request (video{id,title,deleted}, status, message, admin_note, created_at, reviewed_at) |

### Bersama (middleware `auth`)
| Method | URL | Nama route | Keterangan |
|---|---|---|---|
| GET | `/videos/{video}/stream` | `videos.stream` | `response()->file()` dari private disk, mendukung HTTP Range. Aturan akses §6 no. 6 |

Props bertanda *paginated* adalah output `->paginate(10)->withQueryString()` yang dikirim **langsung** (bukan API Resource), dengan bentuk `{ data: [...], links: [{url, label, active}], current_page, last_page, from, to, total }`. Field tiap item di `data` mengikuti daftar di tabel (pakai `through()` / `select` agar tidak membocorkan kolom lain seperti `password` dan `file_path`).

Format tanggal di props: ISO 8601 dengan offset timezone (`2026-11-30T20:00:00+07:00`). Input `starts_at`/`ends_at` dari FE: `datetime-local` (`YYYY-MM-DDTHH:mm`) dan BE menafsirkannya dalam `APP_TIMEZONE`.

---

## 8. Data seeder
- Admin: `admin@mediatama.test` / `password`
- Customer: `budi@mediatama.test`, `sari@mediatama.test` / `password`
- Video: tidak di-seed (file harus di-upload). README menjelaskan langkahnya.

## 9. Deliverable
1. Repo GitHub (public) berisi source code.
2. `database/database.sql`: dump MySQL yang sudah berisi struktur + data seeder.
3. `README.md`: deskripsi, fitur, stack, cara install (composer, npm, `.env`, migrate/seed **atau** import SQL), akun demo, dan alur penggunaan.
4. `.env.example` sudah diset ke MySQL.

## 10. Milestones (ringkas, rincian di `milestones.md` setelah plan FINAL)
- **M0 Setup**: git init, ganti Vue → React, MySQL, timezone, layout dasar.
- **M1 Auth & Role**: login/logout, middleware role, redirect, seeder.
- **M2 Admin CRUD**: customer & video (upload private).
- **M3 Alur akses**: request, approve/reject, grant/revoke, stream terproteksi.
- **M4 Customer & finishing**: dashboard, halaman tonton + countdown, riwayat, README, dump SQL, push GitHub.
- **M5 Deploy shared hosting (opsional)**: struktur folder `public_html`, limit upload PHP, `.env` produksi.

---

## Changelog
- 30 Nov 2026 — Plan FINAL. Catatan terbuka: nilai `VIDEO_MAX_SIZE_MB` menunggu user mengecek limit upload shared hosting (sementara 50).
- 30 Nov 2026 — §7: ditambahkan bentuk props paginated (klarifikasi, tidak mengubah route). Arah desain FE ditetapkan di `tasks/FE.md` (layout ala referensi dashboard "Jurnal", warna merah & biru navy dari website Mediatama).
- 30 Nov 2026 — **Soft delete** untuk `users` & `videos` (§5, §6 no. 8, 10, 12; props `deleted` di §7). Relasi `video_accesses` ↔ `video_requests` diperjelas di §5. `video_views` dinyatakan di luar scope.
- 30 Nov 2026 — §2: larangan symlink dibuat eksplisit (shared hosting tidak mendukung symlink).
- 30 Nov 2026 — Menu admin dikelompokkan: Dashboard / **MASTER DATA** (Customer, Video) / **PERIZINAN** (Permintaan, Akses Video). Halaman Akses tetap ada. §7: `admin.accesses.index` menerima filter `?customer=<id>` (+ props `filters.customer`, `filtered_customer`), dan daftar customer mendapat aksi "Lihat akses" ke halaman itu.
- 30 Nov 2026 — **Onboarding tour** untuk admin & customer (driver.js). §2: pengecualian library. §5: kolom `users.tour_completed_at`. §7: shared prop `auth.user.tour_completed` + route `POST /tour/complete`. Tour muncul otomatis sekali untuk user baru dan bisa dibuka ulang lewat menu profil.

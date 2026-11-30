# Milestones

Acuan: [plan.md](plan.md) (FINAL). Rincian tugas ada di [tasks/BE.md](tasks/BE.md) dan [tasks/FE.md](tasks/FE.md).
Tanpa target tanggal. Kerjakan berurutan. Sebuah milestone dianggap selesai jika semua tugasnya selesai **dan** definisi selesainya terpenuhi.

| # | Milestone | BE | FE | Status |
|---|---|---|---|---|
| M0 | Setup | BE-01 | FE-01 | ✅ |
| M1 | Auth & Role | BE-02, BE-03, BE-04 | FE-02, FE-03 | ✅ |
| M2 | Admin CRUD Customer & Video | BE-05, BE-06, BE-07 | FE-04, FE-05, FE-06 | ✅ |
| M3 | Alur Akses & Stream | BE-08, BE-09, BE-10, BE-11, BE-12, BE-16 | FE-07, FE-08, FE-12, FE-13, FE-14, FE-15 | ✅ |
| M4 | Halaman Customer & Finishing | BE-13, BE-14, BE-17, BE-18 | FE-09, FE-10, FE-11, FE-16, FE-17, FE-18 | ☐ |
| M5 | Deploy Shared Hosting (opsional) | BE-15 | — | ☐ |

> Semua task BE dan FE sudah lengkap. Aturan desain ada di bagian "Aturan Desain" pada [tasks/FE.md](tasks/FE.md).

---

## M0 — Setup
**Tujuan:** project siap dikembangkan dengan stack final.
**Definisi selesai:**
- Repo git ter-inisialisasi dengan commit awal.
- `.env` memakai MySQL, timezone Asia/Jakarta, dan `php artisan migrate` berjalan.
- Vue sudah dihapus, React + Inertia berjalan: `npm run dev` + `php artisan serve` menampilkan satu halaman Inertia React.

## M1 — Auth & Role
**Tujuan:** admin dan customer bisa login, lalu diarahkan ke area masing-masing.
**Definisi selesai:**
- 4 tabel inti + relasi model tersedia, seeder membuat 1 admin + 2 customer.
- Login/logout berjalan. Admin masuk ke `/admin`, customer ke `/dashboard`.
- Akses ke area role lain menghasilkan 403. Tamu diarahkan ke `/login`.
- Layout admin (sidebar) dan customer (top-nav) tampil dengan nama user + tombol logout.

## M2 — Admin CRUD Customer & Video
**Tujuan:** admin bisa mengelola data customer dan video.
**Definisi selesai:**
- Dashboard admin menampilkan 4 angka statistik.
- CRUD customer lengkap (dengan pencarian + paginasi + validasi).
- CRUD video lengkap. File ter-upload ke private storage, dan file lama/terhapus ikut dibersihkan.
- Error validasi tampil di form dan pesan flash tampil setelah aksi.

## M3 — Alur Akses & Stream
**Tujuan:** alur inti brief berjalan dari sisi admin dan server.
**Definisi selesai:**
- Customer bisa membuat request (aturan duplikat ditegakkan server).
- Admin bisa approve (dengan rentang waktu), reject, grant langsung, dan revoke.
- `/videos/{id}/stream` hanya melayani admin atau customer dengan akses aktif, dan mendukung seek (HTTP Range).
- Feature test untuk alur ini lulus.

## M4 — Halaman Customer & Finishing
**Tujuan:** pengalaman customer lengkap dan siap dikirim ke Mediatama.
**Definisi selesai:**
- Dashboard customer menampilkan semua video dengan status + tombol yang sesuai.
- Halaman tonton memutar video, menampilkan hitung mundur, lalu berhenti dan redirect saat waktu habis.
- Riwayat request customer tampil.
- Alur end-to-end brief (5.c a–e) lulus lewat test otomatis `BriefFlowTest` (BE-17), tanpa uji browser: buat customer & video → request → approve dengan rentang waktu → tonton → waktu habis → request ulang.
- `README.md` lengkap, `database/database.sql` ter-update, semua ter-commit di `develop`. Setelah itu user push `develop`, lalu menggabungkannya ke `main` lewat Pull Request di GitHub sebelum link dikirim ke Mediatama.

## M5 — Deploy Shared Hosting (opsional)
**Tujuan:** aplikasi berjalan di shared hosting user.
**Definisi selesai:**
- Panduan `docs/deploy.md` tersedia dan diikuti.
- Upload video sampai batas `VIDEO_MAX_SIZE_MB` berhasil di hosting, dan video bisa di-seek.

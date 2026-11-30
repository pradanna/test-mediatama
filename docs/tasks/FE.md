# Task List — Agent FE

## Instruksi umum (baca sebelum mengerjakan tugas apa pun)
1. **Wajib baca [../plan.md](../plan.md)**, terutama §6 (status akses) dan §7 (kontrak route, nama komponen Inertia, props, bentuk paginasi). Jangan mengubah kontrak. Jika butuh props tambahan, laporkan ke PM.
2. **Wajib ikuti bagian [Aturan Desain](#aturan-desain) di bawah** untuk setiap halaman.
3. Stack: Inertia.js + **React (JavaScript/JSX, bukan TypeScript)** + Tailwind CSS 4 + Vite. Ikon memakai `lucide-react`. **Tanpa** component library lain (shadcn, MUI, Headless UI, dll.) dan tanpa Ziggy. Satu-satunya pengecualian: `driver.js` khusus untuk onboarding tour (FE-18).
4. Area milik FE: `resources/js/**`, `resources/css/**`, `resources/views/app.blade.php`, `vite.config.js`, `package.json`. Jangan mengubah file PHP selain `app.blade.php`.
5. Semua teks UI dalam **Bahasa Indonesia**.
6. Navigasi & form memakai `@inertiajs/react` (`Link`, `router`, `useForm`, `usePage`). URL ditulis literal sesuai plan §7.
7. Sebelum BE menyelesaikan suatu halaman, boleh bekerja dengan props dari stub BE-03 atau data dummy **di dalam file page** (hapus setelah props asli tersedia).
8. **Component-first** (wajib, lihat bagian [Aturan Component-First](#aturan-component-first)): sebelum membuat UI apa pun, cek dulu katalog `resources/js/Components/README.md`. Jika komponennya sudah ada, pakai. Jika belum ada, **buat komponennya dulu** dan daftarkan di katalog, baru dipakai di halaman.
9. Setelah selesai: centang kriteria, ubah `Status` menjadi `DONE`, pastikan `npm run build` sukses, lalu commit `FE-xx: <judul>`. **Commit hanya file milik FE**: jangan `git add -A` / `git add .`. Tambahkan per path (`git add resources/js resources/css docs/tasks/FE.md ...`) dan cek `git status` sebelum commit. Agent BE bekerja di folder yang sama secara paralel.
   **Aturan git:** semua commit dilakukan di branch **`develop`** (cek dengan `git branch --show-current` sebelum commit). **Dilarang** `git push` dalam bentuk apa pun, dilarang commit/merge ke `main`, dilarang membuat branch lain, dan dilarang mengubah remote. Push `develop` dan merge ke `main` (lewat GitHub) dilakukan oleh user.
10. **Ada 2 agent FE yang bekerja paralel** (lihat [Pembagian Lane FE](#pembagian-lane-fe)). Kerjakan hanya task di lane-mu.
11. **Tidak perlu cek lewat browser** (aturan user 30 Nov): agent **tidak** membuka browser/DevTools dan tidak melakukan uji klik manual. Verifikasi cukup dengan: (a) `npm run build` sukses, (b) membaca ulang kode terhadap kontrak plan §7, Aturan Desain, dan tabel Resolusi Layar (class `lg:`/`wide:` yang benar sudah dipasang), (c) props/route yang dipakai sesuai kontrak. Kriteria selesai yang menyebut "uji", "cek di 1366 × 768", dan sejenisnya dibaca sebagai **verifikasi kode**. Di laporan, sebutkan penyesuaian responsif yang dipasang per kelas resolusi.

---

## Pembagian Lane FE

Dua agent FE bekerja bersamaan di folder dan branch `develop` yang sama.

| Lane | Agent | Urutan task | Pemilik file |
|---|---|---|---|
| **A** | FE-A (agent FE pertama) | FE-03 (perbaikan login) → FE-04 → FE-05 → FE-06 → FE-11 | `Pages/Auth/*`, `Pages/Admin/Dashboard.jsx`, `Pages/Admin/Customers/*`, `Pages/Admin/Videos/*`, `Pages/Customer/Requests.jsx`, `Layouts/*`, komponen baru di `Components/Admin/` |
| **B** | FE-B (agent FE kedua) | *VideoThumbnail* → FE-07 → FE-08 → FE-09 → FE-10 | `Pages/Admin/Requests/*`, `Pages/Admin/Accesses/*`, `Pages/Customer/Dashboard.jsx`, `Pages/Customer/Watch.jsx`, komponen baru di `Components/Access/` dan `Components/Video/` |

**Aturan lane:**
1. **Langkah pertama FE-B:** buat `Components/Video/VideoThumbnail.jsx` (placeholder gradien navy + ikon `PlayCircle`, prop `size` `sm|md|lg` dan `onClick` opsional), daftarkan di katalog dan showcase, lalu commit `FE-B: komponen VideoThumbnail`. Komponen ini dipakai FE-06 (lane A) dan FE-09 (lane B). FE-A **tidak boleh** membuat komponen thumbnail sendiri.
2. **Komponen dasar yang sudah ada** (semua yang ada di katalog saat ini) boleh dipakai kedua lane. Mengubahnya **hanya boleh secara aditif** (menambah prop opsional/varian baru, perilaku lama tetap sama). Baca ulang file-nya tepat sebelum mengedit, dan sebutkan perubahannya di laporan.
3. **Komponen baru** dibuat di subfolder lane-mu (lihat tabel). Jika ternyata lane lain juga membutuhkannya, mereka cukup memakainya. Jangan membuat salinan.
4. **File bersama** `Components/README.md` (katalog) dan `Pages/Dev/Components.jsx` (showcase): baca ulang tepat sebelum mengedit, **tambahkan hanya entri/bagian milikmu** dengan edit kecil (jangan menulis ulang seluruh file), dan jangan mengubah entri lane lain.
5. Jangan mengubah halaman milik lane lain. Jika halaman lane lain perlu diubah, laporkan ke PM.
6. Halaman yang props BE-nya belum jadi dikerjakan dengan data dummy di dalam file page (instruksi umum no. 7). Tandai di laporan halaman mana yang masih memakai dummy.
7. Saat commit, `git add` hanya file yang kamu ubah. Update `Status` di file ini hanya untuk task-mu sendiri.

---

## Aturan Component-First

**Alur wajib setiap kali membuat/mengubah halaman:**
1. Pecah tampilan halaman menjadi bagian-bagian UI (tombol, kartu, baris daftar, modal, form field, badge, dll.).
2. Untuk setiap bagian, **cek katalog** `resources/js/Components/README.md`:
   - **Sudah ada** → pakai. Jika perlu variasi kecil, tambahkan prop/varian pada komponen yang ada (jangan menyalin komponen menjadi versi kedua). Pastikan pemakai lama tidak rusak.
   - **Belum ada** → buat komponen baru di `resources/js/Components/` **terlebih dulu**, tambahkan ke katalog, tampilkan di halaman showcase `Dev/Components`, baru dipakai di halaman.
3. Halaman (`Pages/**`) hanya **menyusun** komponen + mengatur data/props/state. Di dalam page **dilarang**:
   - menulis ulang markup yang sudah ada sebagai komponen (mis. `<button className="rounded-full bg-brand-navy ...">` langsung → wajib `<Button>`);
   - membuat elemen UI yang sama ≥ 2 kali (di page yang sama atau berbeda) tanpa dijadikan komponen;
   - menulis kombinasi class panjang untuk elemen generik (tombol, input, kartu, badge, modal).
   Class Tailwind di page hanya untuk tata letak (grid, flex, gap, margin, lebar).
4. Komponen yang spesifik untuk satu fitur tetapi dipakai di lebih dari satu page (mis. `AccessPeriodFields` dipakai FE-07 & FE-08, `VideoThumbnail`, `VideoCard`) tetap dibuat di `Components/`, boleh di subfolder (`Components/Video/`, `Components/Access/`).

**Katalog `resources/js/Components/README.md`** (dibuat di FE-02, diperbarui setiap kali menambah/mengubah komponen). Format per komponen:

```
### Button
- File: Components/Button.jsx
- Kegunaan: semua tombol & link berbentuk tombol
- Props: variant (primary|secondary|danger|danger-solid|ghost), size (md|sm), loading, href, ...rest
- Contoh: <Button variant="primary" loading={processing}>Simpan</Button>
```

**Halaman showcase `Pages/Dev/Components.jsx`** (route `/dev/components`, hanya environment `local`) **dipertahankan sampai proyek selesai**. Setiap komponen baru wajib ditambahkan ke sana dengan semua variannya. Route & page ini dihapus di BE-14 sebelum publikasi.

**Laporan akhir tugas FE wajib menyebut:** komponen yang dipakai ulang, komponen baru yang dibuat/diubah, dan konfirmasi katalog + showcase sudah diperbarui.

---

## Aturan Desain

### Referensi
- **Gaya & layout**: mengikuti referensi dashboard "Jurnal" dari user, yaitu clean dashboard, latar off-white, kartu putih membulat dengan border tipis, sidebar putih dengan item aktif berbentuk pill solid, judul halaman besar dan tebal, label kecil huruf kapital, dan badge berbentuk pill.
- **Warna**: diambil dari website Mediatama, yaitu **merah** (header) dan **biru navy** (tombol menu aktif "Beranda").
- **Light mode saja.** Tidak ada dark mode.

### Token warna
Definisikan di `resources/css/app.css` memakai `@theme` Tailwind 4, lalu gunakan lewat class (`bg-brand-navy`, `text-ink-muted`, dll.). **Jangan** menulis hex langsung di komponen.

```css
@theme {
  --font-sans: "Outfit", ui-sans-serif, system-ui, sans-serif;

  /* Brand (dari Mediatama) */
  --color-brand-red: #E31837;        /* aksen brand, logo, badge hitungan, link "lihat semua" */
  --color-brand-red-dark: #C1122C;   /* hover merah */
  --color-brand-red-soft: #FDECEF;   /* latar badge/alert merah */
  --color-brand-navy: #233A8B;       /* WARNA UTAMA: tombol primer, menu aktif, fokus */
  --color-brand-navy-dark: #1A2C6E;  /* hover navy */
  --color-brand-navy-soft: #EBEEF8;  /* latar lembut navy (hover menu, badge terjadwal) */

  /* Netral */
  --color-canvas: #F6F6F8;           /* latar halaman */
  --color-surface: #FFFFFF;          /* kartu, sidebar, navbar */
  --color-line: #E7E7EC;             /* border & divider */
  --color-ink: #1D2233;              /* teks utama */
  --color-ink-muted: #6B7085;        /* teks sekunder */
  --color-ink-faint: #9A9EAE;        /* placeholder, caption */

  /* Semantik status */
  --color-ok: #15803D;      --color-ok-soft: #E8F6EC;
  --color-warn: #B45309;    --color-warn-soft: #FEF3E2;
  --color-danger: #E31837;  --color-danger-soft: #FDECEF;
}
```

Aturan pemakaian warna:
- **Navy = aksi utama**: tombol primer, item sidebar/top-nav aktif (pill navy, teks putih), ring fokus input, link utama.
- **Merah = identitas brand + bahaya**: blok logo, badge angka (mis. jumlah request pending di sidebar), link "Lihat semua →", garis aksen 3px di atas top-nav customer, tombol hapus/tolak/cabut (versi **outline/soft**, bukan merah solid besar). Tombol merah solid hanya untuk konfirmasi di dalam modal hapus.
- Jangan memakai merah dan navy solid berdampingan dalam satu grup tombol. Pasangan standarnya adalah primer navy + sekunder putih berborder.

### Tipografi
- Font **Outfit** (Google Fonts, weight 400/500/600/700) dimuat di `app.blade.php`.
- Judul halaman: `text-2xl wide:text-3xl font-bold text-ink`, diikuti `· <tanggal hari ini>` kecil (`text-sm text-ink-faint`) di baris yang sama, dan subjudul satu baris `text-ink-muted` di bawahnya (seperti "Dashboard · Monday, 30 November 2026" di referensi).
- Judul kartu/section: `text-lg font-semibold`, deskripsi `text-sm text-ink-muted`.
- Label stat / header kolom / judul grup: `text-xs font-medium uppercase tracking-wider text-ink-muted`.
- Angka statistik: `text-3xl wide:text-4xl font-bold text-ink`.

### Bentuk & spasi
- Kartu: `bg-surface border border-line rounded-2xl` dengan padding `p-6`, **tanpa** bayangan tebal (maksimal `shadow-sm`).
- Tombol, input, dan pill: `rounded-full` untuk tombol dan pill/badge, `rounded-xl` untuk input dan select. Tinggi tombol & input konsisten `h-11` (kecil `h-9`).
- Jarak antar kartu `gap-4`/`gap-6`. Padding konten halaman mengikuti tabel di bagian [Resolusi Layar](#resolusi-layar).
- Daftar/tabel: tampil sebagai **baris di dalam kartu berborder** (seperti daftar "Terlewat" di referensi). Baris dipisah `divide-y divide-line`, hover `bg-canvas`, aksi di ujung kanan. Hindari tabel bergaris kotak-kotak.

### Resolusi Layar

Aplikasi wajib rapi di **dua kelas resolusi desktop**, dengan batas **1366 × 768** (resolusi laptop user), ditambah mobile:

| Kelas | Lebar viewport | Prefix Tailwind | Contoh layar uji |
|---|---|---|---|
| Mobile/tablet | < 1024px | (default, `sm:`, `md:`) | 375 × 812 |
| **Desktop compact** (≤ 1366) | 1024–1366px | `lg:` | **1366 × 768** |
| **Desktop wide** (> 1366) | ≥ 1367px | `wide:` (breakpoint custom) | **1920 × 1080** |

Breakpoint custom didefinisikan di `@theme` pada `resources/css/app.css`:
```css
--breakpoint-wide: 1367px;
```

Aturan per kelas:

| Elemen | Desktop compact (≤ 1366) | Desktop wide (> 1366) |
|---|---|---|
| Sidebar admin | lebar 240px | lebar 272px |
| Padding konten | `px-6 py-6` | `px-10 py-8` |
| Lebar konten | penuh | dibatasi `max-w-[1440px] mx-auto` agar baris tidak terlalu panjang |
| Judul halaman | `text-2xl` | `text-3xl` |
| Angka StatCard | `text-3xl` | `text-4xl` |
| Grid StatCard | 4 kolom | 4 kolom |
| Grid katalog video customer | 3 kolom | 4 kolom |
| Kolom daftar (tabel baris) | kolom sekunder (mis. telepon, tanggal dibuat) boleh disembunyikan atau digabung ke baris kedua | semua kolom tampil |
| Modal | `max-h-[calc(100vh-4rem)]` + scroll di isi modal (tinggi layar 768 sudah terpotong toolbar browser, sisa ±650px) | sama |
| Player halaman tonton | lebar penuh, info countdown **di bawah** player | player + kartu countdown **berdampingan** (2/3 + 1/3) |
| Halaman login | panel ilustrasi tetap tampil, tinggi kartu harus muat tanpa scroll di 1366 × 768 | sama, kartu terpusat |

Aturan umum:
- Desain **dasar** dibuat untuk desktop compact (prefix `lg:`), lalu ditambah penyesuaian `wide:` untuk layar besar. Jangan sebaliknya.
- Di 1366 × 768 tidak boleh ada **scroll horizontal**, teks terpotong tanpa `truncate`/tooltip, atau tombol aksi yang terdorong keluar kartu.
- Elemen penting di atas lipatan pada 1366 × 768: header halaman + aksi utama + awal daftar/form harus terlihat tanpa scroll.

**Verifikasi setiap task FE** (tanpa browser, lihat instruksi umum no. 11): pastikan lewat kode bahwa aturan ketiga kelas (**mobile**, **≤ 1366**, **> 1366**) sudah diterapkan, lalu sebutkan penyesuaiannya per kelas di laporan task.

### Layout Admin (`Layouts/AdminLayout.jsx`)
- **Sidebar kiri** lebar 240px (compact) / 272px (wide), `bg-surface`, border kanan `border-line`, tetap (sticky) penuh tinggi.
  - Atas: komponen `BrandLogo` (logo resmi Mediatama `public/images/logo-mediatama.png`, disetujui user 30 Nov 2026) dengan subjudul kecil "Sistem Perizinan Video". Di semua tempat, logo **hanya** dirender lewat `BrandLogo`.
  - Menu (ikon lucide + label), dikelompokkan dengan judul grup (lihat FE-12): Dashboard (`LayoutGrid`) · **MASTER DATA**: Customer (`Users`), Video (`Film`) · **PERIZINAN**: Permintaan (`Inbox` + `CountBadge` jumlah pending), Akses Video (`KeyRound`).
  - Item aktif: pill `bg-brand-navy text-white rounded-full`. Item lain: `text-ink`, hover `bg-brand-navy-soft`.
  - Bawah (dipisah divider): avatar inisial + nama + email kecil (informasi saja). **Tidak ada tombol logout di sidebar**: logout hanya lewat `UserMenu` di topbar (keputusan user 30 Nov).
- **Topbar** tipis di area konten (`bg-canvas`, border bawah `border-line`): paling kanan **`UserMenu`** (profil + dropdown, lihat FE-16), dan tombol aksi utama halaman (jika ada) di sebelah kirinya.
- Mobile (< `lg`): sidebar menjadi drawer, dibuka lewat tombol hamburger di topbar.

### Layout Customer (`Layouts/CustomerLayout.jsx`)
- **Top-nav** `bg-surface` dengan **garis aksen merah 3px** di paling atas dan border bawah `border-line`.
  - Kiri: logo yang sama dengan admin.
  - Tengah/kiri: menu "Video" (`/dashboard`) dan "Permintaan Saya" (`/my-requests`). Item aktif berbentuk pill navy seperti tombol "Beranda" di website Mediatama.
  - Kanan: **`UserMenu`**, komponen yang sama dengan admin (lihat FE-16).
- Konten maksimal `max-w-6xl mx-auto`.
- Mobile: menu masuk ke tombol hamburger.

### Badge status (komponen `StatusBadge`)
Pill kecil `rounded-full px-3 py-1 text-xs font-medium`, dengan titik bulat 6px di kiri.

| Konteks | Nilai | Label | Warna |
|---|---|---|---|
| Akses customer (§6) | `none` | Belum ada akses | `bg-canvas text-ink-muted` |
| | `pending` | Menunggu persetujuan | `bg-warn-soft text-warn` |
| | `rejected` | Ditolak | `bg-danger-soft text-danger` |
| | `scheduled` | Terjadwal | `bg-brand-navy-soft text-brand-navy` |
| | `active` | Aktif | `bg-ok-soft text-ok` |
| | `expired` | Kedaluwarsa | `bg-canvas text-ink-muted` |
| Request | `pending` / `approved` / `rejected` | Menunggu / Disetujui / Ditolak | warn / ok / danger |
| Akses (admin) | `scheduled` / `active` / `expired` / `revoked` | Terjadwal / Aktif / Kedaluwarsa / Dicabut | navy / ok / muted / danger |

### Pola komponen lain
- **Kartu statistik** (seperti referensi): label uppercase di kiri atas, ikon dalam lingkaran `bg-canvas` di kanan atas, angka besar, divider, lalu caption kecil + link `→`.
- **Flash/toast**: muncul di kanan atas, kartu putih dengan garis kiri hijau (success) atau merah (error), hilang otomatis setelah 4 detik, bisa ditutup.
- **Modal**: overlay `bg-ink/40`, kartu `rounded-2xl` maksimal `max-w-lg`, tutup dengan tombol X / Esc / klik overlay. Tombol: batal (sekunder) di kiri, aksi di kanan.
- **Tombol ikon** (hamburger, logout, aksi Edit/Hapus/Preview di baris tabel, tutup modal): wajib memakai komponen `IconButton` (prop `icon`, `label` untuk `aria-label` + tooltip `title`, `variant` `default|danger`, `size` `sm|md`, `href` opsional). Jangan menulis `<button>` ikon langsung di layout/page.
- **Badge angka** (mis. jumlah permintaan di sidebar): komponen `CountBadge`.
- **Pill label umum** (mis. "Perlu ditinjau", "Dihapus"): komponen `Badge` dengan prop `tone` `neutral|navy|ok|warn|danger`. `StatusBadge` sebaiknya memakai `Badge` di dalamnya. Pemilik: lane A.
- **Filter tab berbentuk pill** (FE-07 status request, FE-09 filter katalog, dan filter lain): komponen `PillTabs` (props `items: [{value,label,count?}]`, `value`, `onChange`, `aria-label`). Tab aktif `bg-brand-navy text-white`. Pemilik: lane B.
- **Tombol teks/link** (mis. "Lihat pesan penuh"): `Button` varian `link` (tambahkan secara aditif jika belum ada).
- **Empty state**: ikon lucide besar abu-abu, judul singkat, satu kalimat penjelasan, dan tombol aksi jika relevan.
- **Error validasi**: teks `text-xs text-danger` di bawah field, dan border input berubah merah.
- **Data terhapus** (`deleted: true` pada customer/video di daftar request, akses, dan riwayat): nama dicoret tipis (`line-through text-ink-faint`) + pill kecil abu-abu "Dihapus". Aksi pada baris itu (Setujui, Cabut) disembunyikan. Buat komponen `DeletedLabel`.
- **Format tanggal**: `Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' })` → "30 Nov 2026, 20.00". Buat helper di `resources/js/lib/format.js` (juga untuk ukuran file: "12,4 MB").
- **Thumbnail video**: tidak ada thumbnail asli. Pakai placeholder `aspect-video rounded-xl` dengan gradien `from-brand-navy to-brand-navy-dark` dan ikon `PlayCircle` putih di tengah.

---

### [FE-01] Ganti Vue ke React + Inertia
- Milestone: M0
- Status: DONE
- Bergantung pada: none (boleh paralel dengan BE-01)
- Konteks: repo terpasang `@inertiajs/vue3` + `@vitejs/plugin-vue`, sedangkan stack final memakai React.
- Yang dikerjakan:
  - `npm uninstall vue @vitejs/plugin-vue @inertiajs/vue3`
  - `npm install -D react react-dom @inertiajs/react @vitejs/plugin-react lucide-react`
  - `vite.config.js`: tambah plugin `react()`, ubah input menjadi `resources/js/app.jsx`.
  - Hapus `resources/js/app.js`, lalu buat `resources/js/app.jsx`: `createInertiaApp` dengan resolver `import.meta.glob('./Pages/**/*.jsx', { eager: true })`, `createRoot`, title `"%s - Mediatama Video"`, progress bar warna `#233A8B`.
  - Pertahankan `bootstrap.js` (axios) jika masih dipakai, atau hapus jika tidak.
  - Buat `resources/views/app.blade.php`: `<html lang="id">`, meta viewport + CSRF, link Google Fonts **Outfit** (400;500;600;700), `@viteReactRefresh`, `@vite(['resources/css/app.css', 'resources/js/app.jsx'])`, `@inertiaHead`, `@inertia`.
  - `resources/css/app.css`: masukkan blok `@theme` dari Aturan Desain dan `body { @apply bg-canvas text-ink font-sans antialiased; }`.
  - Hapus `resources/views/welcome.blade.php`.
  - Buat folder `Pages/`, `Layouts/`, `Components/`, `lib/`, dan page sementara `Pages/Auth/Login.jsx` berisi teks "Login".
- Kriteria selesai:
  - [x] Tidak ada lagi dependency Vue di `package.json`.
  - [x] `npm run build` sukses.
  - [ ] Setelah BE-03 selesai: `/login` menampilkan page React dengan font Outfit dan latar `canvas`.
- Di luar cakupan: styling halaman, logika form.

---

### [FE-02] Komponen dasar UI
- Milestone: M1
- Status: DONE
- Bergantung pada: FE-01
- Yang dikerjakan (semua di `resources/js/Components/`, mengikuti Aturan Desain):
  - `Button.jsx`: varian `primary` (navy), `secondary` (putih berborder), `danger` (soft merah), `danger-solid` (khusus modal hapus), `ghost`; ukuran `md`/`sm`; prop `loading` (spinner + disabled); bisa dirender sebagai `Link` jika diberi `href`.
  - `TextInput.jsx`, `Textarea.jsx`, `Select.jsx`, `FileInput.jsx`, `DateTimeInput.jsx` (`type="datetime-local"`). Semua menerima `label`, `error`, `hint`, `required`.
  - `Card.jsx` (dengan opsi `title`, `description`, `actions`), `StatCard.jsx`, `StatusBadge.jsx` (mapping sesuai tabel badge, prop `type` = `access|request|grant` dan `value`).
  - `Modal.jsx`, `ConfirmDialog.jsx` (judul, pesan, label tombol, `onConfirm`, `processing`).
  - `FlashToast.jsx` (membaca `usePage().props.flash`, tampil setiap kali flash berubah).
  - `Pagination.jsx` (menerima `links` dari paginator Laravel, `preserveScroll`; tidak dirender jika hanya 1 halaman).
  - `EmptyState.jsx`, `PageHeader.jsx` (judul + tanggal hari ini + subjudul + slot aksi di kanan), `SearchInput.jsx` (debounce 300 ms, memakai `router.get` dengan `preserveState`, `replace`).
  - `lib/format.js`: `formatDateTime`, `formatDate`, `formatFileSize`, `initials(name)`.
- Kriteria selesai:
  - [x] Semua komponen dipakai minimal di satu halaman pada tugas berikutnya (tidak ada komponen mati).
  - [x] Fokus keyboard terlihat (ring navy), modal bisa ditutup dengan Esc.
  - [x] Tidak ada warna hex di komponen; semuanya memakai token.

---

### [FE-03] Halaman login + layout admin & customer
- Milestone: M1
- Status: DONE
- Bergantung pada: FE-02, BE-03
- Yang dikerjakan:
  - `Pages/Auth/Login.jsx`: layar penuh `bg-canvas`, kartu login terpusat (`max-w-md`) berisi logo di atas, judul "Masuk", subjudul "Sistem Perizinan Menonton Video", input email + password, checkbox "Ingat saya", dan tombol primer lebar penuh "Masuk" (loading saat submit). Error dari server tampil di bawah field email. Form `POST /login`.
  - `Layouts/AdminLayout.jsx` dan `Layouts/CustomerLayout.jsx` sesuai Aturan Desain. Keduanya merender `FlashToast`. Logout memakai `router.post('/logout')`.
  - Menu aktif ditentukan dari `usePage().url` (prefix match).
  - Pasang layout lewat properti `Page.layout = page => <AdminLayout>{page}</AdminLayout>` (persistent layout).
- Kriteria selesai:
  - [x] Login admin masuk ke `/admin` dengan sidebar; login customer masuk ke `/dashboard` dengan top-nav.
  - [x] Login salah menampilkan pesan error dan password dikosongkan.
  - [x] Logout kembali ke `/login`.
  - [x] Layout tetap rapi di lebar 375px (drawer/hamburger berfungsi).

---

### [FE-04] Dashboard admin
- Milestone: M2
- Status: DONE
- Bergantung pada: FE-03, BE-05
- Yang dikerjakan: `Pages/Admin/Dashboard.jsx`.
  - `PageHeader` "Dashboard" + subjudul "Ringkasan data customer, video, dan perizinan."
  - Grid 4 `StatCard` (1 kolom di mobile, 2 di tablet, 4 di desktop): Total Customer (`Users`, link "Kelola customer →"), Total Video (`Film`, "Kelola video →"), Permintaan Menunggu (`Inbox`; jika > 0 beri badge "Perlu ditinjau" warna warn; link "Tinjau →" ke `/admin/requests`), Akses Aktif (`KeyRound`, "Lihat akses →").
- Kriteria selesai:
  - [x] Angka sesuai props `stats`, dan semua link berfungsi.

---

### [FE-05] CRUD customer
- Milestone: M2
- Status: DONE
- Bergantung pada: FE-03, BE-06
- Yang dikerjakan:
  - `Pages/Admin/Customers/Index.jsx`: header "Customer" + tombol "+ Tambah Customer". Kartu berisi `SearchInput` (nilai awal `filters.search`) lalu daftar baris: avatar inisial, nama (bold), email (muted), telepon, tanggal dibuat, serta aksi ikon Edit (`Pencil`) & Hapus (`Trash2`). Hapus memakai `ConfirmDialog` ("Hapus customer <nama>? Customer tidak bisa login lagi, akses aktifnya dicabut, dan permintaan yang menunggu otomatis ditolak.") lalu `router.delete`. `Pagination` di bawah. `EmptyState` jika kosong (bedakan "belum ada data" vs "tidak ditemukan").
  - `Pages/Admin/Customers/Form.jsx`: satu halaman untuk tambah/edit (berdasarkan `customer` null atau tidak). Field nama, email, telepon, password (pada mode edit ada hint "Kosongkan jika tidak diubah"). Tombol "Simpan" + "Batal" (kembali ke index). Edit dikirim dengan `useForm().put`.
- Kriteria selesai:
  - [x] Tambah, edit, dan hapus berjalan dengan toast sukses.
  - [x] Error validasi server tampil per field.
  - [x] Search mempertahankan input dan berfungsi bersama paginasi.

---

### [FE-06] CRUD video dengan upload
- Milestone: M2
- Status: DONE
- Bergantung pada: FE-03, BE-07
- Yang dikerjakan:
  - `Pages/Admin/Videos/Index.jsx`: header "Video" + "+ Tambah Video". Daftar baris: placeholder thumbnail kecil (gradien navy, 96px), judul, ukuran file, tanggal upload, serta aksi Preview (`Play`), Edit, Hapus. **Preview** membuka `Modal` berisi `<video controls src={stream_url}>`. Hapus memakai konfirmasi ("Hapus video <judul>? Video tidak bisa ditonton lagi, akses aktifnya dicabut, dan permintaan yang menunggu otomatis ditolak.").
  - `Pages/Admin/Videos/Form.jsx`: judul, deskripsi, dan area upload (kotak dashed `rounded-2xl`, klik untuk memilih file, tampilkan nama + ukuran file terpilih, hint "Format MP4 atau WebM, maksimal {max_size_mb} MB"). **Validasi di sisi klien** untuk ukuran > `max_size_mb` dan ekstensi, sebelum submit. Saat upload tampilkan **progress bar** (navy) dari `form.progress`. Mode edit: tampilkan file saat ini + opsi ganti file. Submit edit memakai `form.post(url, { forceFormData: true })` dengan `_method: 'put'` di data.
- Kriteria selesai:
  - [x] Upload menampilkan progress dan berhasil; toast muncul.
  - [x] File terlalu besar ditolak di klien dengan pesan yang jelas, dan error server tetap ditampilkan.
  - [x] Preview memutar video.

---

### [FE-07] Kelola permintaan akses
- Milestone: M3
- Status: DONE
- Bergantung pada: FE-03, BE-10
- Yang dikerjakan: `Pages/Admin/Requests/Index.jsx`.
  - Header "Permintaan Akses". Tab pill: Menunggu / Disetujui / Ditolak / Semua (memakai `router.get` dengan `?status=`, tab aktif pill navy).
  - Baris: nama customer, judul video, pesan customer (dipotong 1 baris, tooltip/expand), tanggal request, `StatusBadge`, aksi.
  - Baris `pending`: tombol "Setujui" (primary sm) dan "Tolak" (danger sm).
  - **Modal Setujui**: info customer + video, `DateTimeInput` "Mulai" (default: sekarang, dibulatkan ke 5 menit) dan "Selesai" (default: mulai + 1 hari), tombol preset durasi **+1 jam, +1 hari, +7 hari** (mengubah Selesai berdasarkan Mulai), dan catatan opsional. Validasi klien: selesai > mulai. Submit `POST /admin/requests/{id}/approve`.
  - **Modal Tolak**: textarea alasan (opsional), lalu submit ke route reject.
  - Baris yang sudah direview menampilkan `admin_note` dan `reviewed_at` (muted).
- Kriteria selesai:
  - [x] Approve dengan rentang waktu tersimpan benar; toast muncul; request pindah dari tab Menunggu.
  - [x] Error validasi tanggal dari server tampil di modal.

---

### [FE-08] Kelola akses (grant & revoke)
- Milestone: M3
- Status: DONE
- Bergantung pada: FE-03, BE-11
- Yang dikerjakan: `Pages/Admin/Accesses/Index.jsx`.
  - Header "Akses Video" + tombol "+ Beri Akses".
  - Daftar baris: customer, video, rentang "Mulai – Selesai", `StatusBadge` (type `grant`), aksi "Cabut" (danger sm, **hanya** untuk scheduled/active, dengan `ConfirmDialog`).
  - **Modal Beri Akses**: `Select` customer (dari props `customers`), `Select` video (`videos`), mulai/selesai + preset durasi yang sama dengan FE-07 (ekstrak menjadi komponen `AccessPeriodFields` agar dipakai bersama).
- Kriteria selesai:
  - [x] Grant & revoke berjalan, status badge berubah sesuai.
  - [x] Error "sudah punya akses aktif" dari server tampil di modal/toast.

---

### [FE-09] Dashboard customer (katalog video)
- Milestone: M4
- Status: DONE
- Bergantung pada: FE-03, BE-13
- Yang dikerjakan: `Pages/Customer/Dashboard.jsx`.
  - `PageHeader` "Halo, <nama>" + subjudul "Ajukan akses untuk menonton video. Akses berlaku sesuai waktu yang ditentukan admin."
  - Grid kartu video (1/2/3 kolom): placeholder thumbnail, judul, deskripsi (maks 2 baris), `StatusBadge` (type `access`), info waktu, dan tombol aksi:

    | `access_status` | Info waktu | Tombol |
    |---|---|---|
    | `none` | — | "Ajukan Akses" (primary) |
    | `pending` | "Menunggu persetujuan admin" | disabled "Menunggu" |
    | `rejected` | "Permintaan sebelumnya ditolak" | "Ajukan Ulang" (primary) |
    | `scheduled` | "Mulai {starts_at}" | disabled "Belum dimulai" |
    | `active` | "Berakhir {ends_at}" | "Tonton" (primary, ikon `Play`) → `/videos/{id}/watch` |
    | `expired` | "Berakhir {ends_at}" | "Ajukan Ulang" (primary) |

  - Kartu `active` diberi border kiri/atas tegas `border-ok` agar menonjol, dan thumbnail-nya bisa diklik untuk menonton.
  - **Modal Ajukan Akses**: judul video + textarea pesan opsional ("Contoh: untuk materi pelatihan minggu ini"), lalu `POST /videos/{id}/request`.
  - Filter sederhana di atas grid: pill "Semua / Bisa ditonton / Menunggu" (filter di klien).
- Kriteria selesai:
  - [x] Setiap status menampilkan badge, info, dan tombol yang benar.
  - [x] Ajukan akses lalu kartu berubah menjadi "Menunggu" + toast.
  - [x] `EmptyState` jika belum ada video.

---

### [FE-10] Halaman tonton video
- Milestone: M4
- Status: DONE
- Bergantung pada: FE-03, BE-12, BE-13
- Yang dikerjakan: `Pages/Customer/Watch.jsx`.
  - Link kembali "← Kembali ke daftar video", judul, dan deskripsi.
  - Player `<video controls controlsList="nodownload" disablePictureInPicture onContextMenu={e => e.preventDefault()} src={stream_url}>` di dalam kartu `rounded-2xl`, latar hitam, `aspect-video`.
  - **Hitung mundur**: saat mount hitung `offset = Date.parse(server_now) - Date.now()`; sisa waktu = `Date.parse(ends_at) - (Date.now() + offset)`, update setiap detik. Tampilkan di kartu samping/atas: "Sisa waktu akses", format `HH:MM:SS` (tambah "X hari" jika > 24 jam), dan "Berakhir {ends_at}". Warna teks berubah `text-warn` jika < 10 menit dan `text-danger` jika < 1 menit.
  - **Saat waktu habis**: `video.pause()`, tampilkan overlay di atas player "Waktu akses Anda telah berakhir" + tombol "Ajukan Ulang Akses" (ke `/dashboard`), lalu redirect otomatis ke `/dashboard` setelah 5 detik.
  - Event `error` pada `<video>` (mis. server mengembalikan 403 setelah waktu habis): tampilkan overlay yang sama.
  - Bersihkan interval & timeout saat unmount.
- Kriteria selesai:
  - [x] Video bisa diputar dan di-seek.
  - [x] Uji dengan akses yang berakhir 2 menit lagi: countdown akurat, berubah warna, player berhenti, overlay muncul, lalu redirect.
  - [x] Tidak ada tombol download / menu klik kanan pada player.

---

### [FE-11] Riwayat permintaan customer
- Milestone: M4
- Status: DONE
- Bergantung pada: FE-03, BE-13
- Yang dikerjakan: `Pages/Customer/Requests.jsx`.
  - Header "Permintaan Saya". Daftar baris: judul video, tanggal pengajuan, pesan, `StatusBadge` (type `request`), serta tanggal & catatan admin jika sudah direview. Ada `Pagination` dan `EmptyState` ("Belum ada permintaan" + tombol "Lihat Video").
- Kriteria selesai:
  - [x] Data sesuai props; badge dan catatan admin tampil.

---

### [FE-12] Pengelompokan menu sidebar admin + aksi "Lihat akses"
- Milestone: M3
- Lane: **A**
- Status: DONE
- Bergantung pada: FE-03, FE-05
- Konteks: keputusan user 30 Nov. Menu admin dikelompokkan dengan judul grup, dan halaman Akses tetap ada.
- Yang dikerjakan:
  - `AdminLayout`: susun menu menjadi:
    ```
    Dashboard
    MASTER DATA      → Customer, Video
    PERIZINAN        → Permintaan (CountBadge), Akses Video
    ```
    Judul grup memakai komponen baru `NavGroupLabel` (gaya label: `text-xs font-medium uppercase tracking-wider text-ink-faint`, jarak atas `mt-6 mb-2`, padding kiri sejajar ikon menu). Label menu "Akses" diganti menjadi **"Akses Video"**. Definisikan menu sebagai array data (`[{group, items:[...]}]`), jangan ditulis berulang. Drawer mobile memakai struktur yang sama.
  - `Admin/Customers/Index`: tambah aksi `IconButton` "Lihat akses" (ikon `KeyRound`) di setiap baris → `/admin/accesses?customer={id}`.
  - Daftarkan `NavGroupLabel` di katalog + showcase.
- Kriteria selesai:
  - [x] Sidebar desktop & drawer mobile menampilkan 2 grup dengan judul.
  - [x] Menu aktif tetap benar (mis. `/admin/accesses?customer=3` → "Akses Video" aktif).
  - [x] Tombol "Lihat akses" membuka halaman Akses terfilter.

---

### [FE-13] Tampilan filter customer di halaman Akses
- Milestone: M3
- Lane: **B**
- Status: DONE
- Bergantung pada: FE-08, BE-16
- Yang dikerjakan (`Admin/Accesses/Index`):
  - Jika `filtered_customer` ada: tampilkan di bawah header sebuah chip/baris info "Menampilkan akses untuk: **{nama}**" (+ `DeletedLabel` jika terhapus) dengan tombol "× Hapus filter" → `/admin/accesses`. Pakai komponen yang ada (`Badge`, `Button` varian `link`/`ghost`, `IconButton`). Jika butuh komponen baru (mis. `FilterChip`), buat dulu sesuai aturan component-first.
  - Modal "Beri Akses" yang dibuka saat filter aktif: pilihan customer otomatis terisi customer tersebut.
  - Empty state khusus: "Customer ini belum memiliki akses video."
- Kriteria selesai:
  - [x] Filter tampil & bisa dihapus; paginasi mempertahankan filter.
  - [x] Modal Beri Akses ter-prefill customer.

---

### [FE-14] Penyesuaian dua resolusi: fondasi + halaman lane A
- Milestone: M3
- Lane: **A**
- Status: DONE
- Bergantung pada: none (kerjakan **segera** setelah task yang sedang berjalan, sebelum FE-12)
- Konteks: aturan baru user 30 Nov: aplikasi harus rapi di ≤ 1366 × 768 dan > 1366. Lihat [Resolusi Layar](#resolusi-layar).
- Yang dikerjakan:
  - Tambah `--breakpoint-wide: 1367px;` di `@theme` (`resources/css/app.css`).
  - Sesuaikan komponen dasar sesuai tabel: `PageHeader` (ukuran judul), `StatCard` (ukuran angka), `Modal` (max-height + scroll isi).
  - `AdminLayout` & `CustomerLayout`: lebar sidebar, padding konten, dan pembatas lebar konten `wide:`.
  - Cek & rapikan semua halaman lane A yang sudah ada: Login, Admin/Dashboard, Admin/Customers/*, Admin/Videos/* (jika sudah ada).
  - Update katalog untuk komponen yang berubah.
- Kriteria selesai:
  - [x] Semua halaman lane A rapi di 1366 × 768, 1920 × 1080, dan 375 × 812 (tidak ada scroll horizontal).
  - [x] Login muat tanpa scroll vertikal di 1366 × 768.
  - [x] Modal dengan isi panjang bisa di-scroll di 1366 × 768.

---

### [FE-15] Penyesuaian dua resolusi: halaman lane B
- Milestone: M3
- Lane: **B**
- Status: DONE
- Bergantung pada: FE-14 (breakpoint `wide:` & komponen dasar)
- Yang dikerjakan:
  - Rapikan halaman lane B yang sudah ada (Admin/Requests, Admin/Accesses) sesuai tabel [Resolusi Layar](#resolusi-layar).
  - Halaman lane B berikutnya (FE-09 katalog 3/4 kolom, FE-10 player berdampingan di `wide:`) langsung dibuat mengikuti aturan ini.
- Kriteria selesai:
  - [x] Halaman Requests & Accesses rapi di 1366 × 768, 1920 × 1080, dan 375 × 812.

---

### [FE-16] Profil + dropdown di kanan atas (UserMenu)
- Milestone: M4
- Lane: **A**
- Status: DONE
- Bergantung pada: FE-11 (kerjakan setelah FE-11)
- Konteks: permintaan user 30 Nov. Topbar admin di kanan atas masih kosong, jadi profil user ditaruh di sana. Logout dipindah dari sidebar ke dropdown profil. Customer memakai komponen yang sama agar konsisten.
- Yang dikerjakan (component-first):
  - Komponen dasar `Components/Dropdown.jsx` (jika belum ada): trigger + panel, buka/tutup dengan klik, tutup dengan klik di luar dan `Esc`, fokus keyboard, `aria-expanded`/`aria-haspopup`, panel rata kanan (`align="right"`), `rounded-2xl border border-line bg-surface shadow-sm`, lebar ±256px. Jika `CustomerLayout` sudah punya dropdown inline, pindahkan logikanya ke komponen ini.
  - Komponen `Components/UserMenu.jsx` (membaca `usePage().props.auth.user`):
    - **Trigger**: `Avatar` inisial + nama + ikon `ChevronDown`. Di mobile hanya avatar. Di compact nama di-`truncate` (maks ±140px).
    - **Panel dropdown**:
      1. Bagian info: `Avatar` lebih besar, **nama** (semibold), **email** (muted, `truncate` + `title`), dan `Badge` role ("Admin" tone `navy` / "Customer" tone `neutral`).
      2. Divider.
      3. Item **"Keluar"** (ikon `LogOut`, warna danger) → `router.post('/logout')`.
  - `AdminLayout`:
    - Pasang `UserMenu` di **paling kanan topbar** (aksi halaman, jika ada, di sebelah kirinya).
    - **Hapus tombol logout di sidebar.** Blok info user di bawah sidebar tetap ada tanpa tombol.
    - Drawer mobile: tidak ada tombol logout terpisah, karena logout lewat `UserMenu` di topbar.
  - `CustomerLayout`: ganti dropdown lama dengan `UserMenu`, dengan isi panel yang sama.
  - Daftarkan `Dropdown` dan `UserMenu` di katalog + showcase.
- Kriteria selesai:
  - [x] Admin: profil tampil di kanan atas, dropdown berisi nama, email, role, dan Keluar. Logout berfungsi. Tidak ada tombol logout di sidebar maupun drawer.
  - [x] Customer: dropdown sama persis isinya.
  - [x] Dropdown tertutup saat klik di luar, `Esc`, dan setelah navigasi.
  - [x] Rapi di 1366 × 768, 1920 × 1080, dan 375 × 812 (email panjang tidak merusak layout).

---

### [FE-17] Komponen daftar (DataList) — perapian component-first
- Milestone: M4
- Lane: **A** (izin khusus PM: boleh mengubah halaman lane B karena FE-B sudah idle)
- Status: DONE
- Bergantung pada: FE-16
- Konteks: temuan review PM. Markup daftar baris (`<ul className="divide-y divide-line">` + `<li>` dengan `px-4 py-4 hover:bg-canvas sm:flex-row ... lg:px-6`) ditulis ulang di **5 halaman**. Ini melanggar aturan component-first no. 3.
- Yang dikerjakan:
  - Buat `Components/DataList.jsx` (container daftar di dalam `Card noPadding`) dan `Components/DataListRow.jsx` (baris: slot konten kiri + slot `actions` kanan, padding & hover standar, responsif sesuai Resolusi Layar). Daftarkan di katalog + showcase.
  - Refactor ke komponen tersebut **tanpa mengubah tampilan/perilaku**: `Admin/Customers/Index`, `Admin/Videos/Index`, `Admin/Requests/Index`, `Admin/Accesses/Index`, `Customer/Requests`.
- Kriteria selesai:
  - [x] Tidak ada lagi `divide-y divide-line` atau class baris daftar yang ditulis langsung di `Pages/**` (kecuali showcase).
  - [x] `npm run build` sukses; tampilan tetap sama (verifikasi kode).

---

### [FE-18] Onboarding tour (driver.js)
- Milestone: M4
- Lane: **B** (izin khusus PM: boleh mengubah `UserMenu`, kedua layout, `Admin/Dashboard`, `Customer/Dashboard`, dan `VideoCard` secara **aditif**: hanya menambah atribut `data-tour` dan item menu. FE-A sedang mengerjakan FE-17 di file lain.)
- Status: TODO
- Bergantung pada: BE-18 (props `auth.user.tour_completed` & route `tour.complete`). Boleh mulai lebih dulu dengan fallback `tour_completed ?? true`.
- Konteks: tour muncul otomatis sekali untuk user baru, bisa dibuka ulang lewat menu profil (plan changelog 30 Nov).
- Yang dikerjakan:
  - `npm install driver.js` (versi 1.x, pin di `package.json`). Ini satu-satunya library UI tambahan yang diizinkan.
  - **Target langkah memakai atribut `data-tour="..."`**, bukan class/id styling. Tambahkan atribut ke elemen terkait:
    - Admin: `stats` (grid StatCard), `nav-customers`, `nav-videos`, `nav-requests`, `nav-accesses` (item sidebar), `user-menu` (trigger UserMenu).
    - Customer: `video-card` (kartu **pertama** saja), `video-status` (badge di kartu pertama), `video-action` (tombol aksi di kartu pertama), `catalog-filter` (PillTabs), `nav-my-requests`, `user-menu`.
  - `resources/js/lib/tours.js`: definisi langkah sebagai data (judul + deskripsi Bahasa Indonesia):
    - **Admin** (dijalankan di `/admin`):
      1. *(tanpa elemen)* "Selamat datang di Mediatama Video": panduan singkat mengelola izin menonton video.
      2. `stats`: ringkasan jumlah customer, video, permintaan menunggu, dan akses aktif.
      3. `nav-customers`: buat & kelola akun customer (customer tidak bisa daftar sendiri).
      4. `nav-videos`: upload video MP4/WebM; file disimpan privat.
      5. `nav-requests`: setujui permintaan dengan menentukan waktu mulai & selesai, atau tolak.
      6. `nav-accesses`: pantau akses berjalan, beri akses langsung, atau cabut akses.
      7. `user-menu`: profil, buka ulang panduan lewat "Lihat panduan", dan tombol Keluar.
    - **Customer** (dijalankan di `/dashboard`):
      1. *(tanpa elemen)* "Selamat datang": minta akses lalu tonton video yang disetujui admin.
      2. `video-card`: daftar video yang tersedia.
      3. `video-status`: arti status (Belum ada akses, Menunggu, Terjadwal, Aktif, Ditolak, Kedaluwarsa).
      4. `video-action`: "Ajukan Akses". Admin menentukan rentang waktu tonton, dan setelah habis bisa ajukan ulang.
      5. `catalog-filter`: saring video yang bisa ditonton / menunggu.
      6. `nav-my-requests`: riwayat permintaan & catatan admin.
      7. `user-menu`: profil, "Lihat panduan", dan Keluar.
  - Hook `resources/js/lib/useOnboardingTour.js` (atau komponen `OnboardingTour`):
    - Bahasa: `nextBtnText: 'Lanjut'`, `prevBtnText: 'Kembali'`, `doneBtnText: 'Selesai'`, `progressText: '{{current}} dari {{total}}'`, `showProgress: true`, bisa ditutup dengan `Esc`/klik overlay/tombol ×.
    - **Langkah yang elemennya tidak ada atau tidak terlihat** (mis. katalog kosong, atau sidebar tersembunyi di mobile) dilewati, kecuali langkah sambutan.
    - Mulai otomatis **sekali** jika `auth.user.tour_completed === false` dan user berada di halaman awal role-nya. Tunda ±300 ms agar layout selesai render.
    - Saat tour selesai **atau dilewati** (`onDestroyed`): jika belum completed, `router.post('/tour/complete', {}, { preserveScroll: true, preserveState: true })`.
  - `UserMenu`: tambah item **"Lihat panduan"** (ikon `CircleHelp`) di atas "Keluar". Jika sudah berada di halaman awal role, tour langsung dijalankan. Jika tidak, navigasi ke `/admin?tour=1` atau `/dashboard?tour=1`, dan halaman awal menjalankan tour jika ada query `tour=1`.
  - **Styling** popover driver.js memakai token (tanpa hex) di `resources/css/app.css` (override class `.driver-popover*`): kartu `bg-surface rounded-2xl border-line`, judul semibold `text-ink`, deskripsi `text-ink-muted`, tombol Lanjut/Selesai seperti `Button primary` (navy, `rounded-full`), tombol Kembali seperti `secondary`, progress `text-ink-faint`, font Outfit.
  - Responsif: lebar popover maks ±320px; di mobile tetap terbaca (verifikasi kode, tanpa browser).
  - Catat `OnboardingTour`/hook dan perubahan `UserMenu` di katalog komponen.
- Kriteria selesai:
  - [ ] `npm run build` sukses, dan `driver.js` hanya diimpor di modul tour.
  - [ ] Logika mulai-otomatis, lewati langkah tanpa elemen, dan POST complete sesuai spesifikasi (verifikasi kode).
  - [ ] Item "Lihat panduan" ada di UserMenu admin & customer.
  - [ ] Tidak ada warna hex di override CSS.

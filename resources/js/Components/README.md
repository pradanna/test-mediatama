# Katalog Komponen & Helper UI

Daftar seluruh komponen di `resources/js/Components/` dan helper di `resources/js/lib/`.
**Wajib dicek sebelum membuat UI baru** sesuai Aturan Component-First di `docs/tasks/FE.md`.

---

## Komponen UI

### AccessPeriodFields
- File: Components/Access/AccessPeriodFields.jsx
- Kegunaan: pasangan input `Mulai` & `Selesai` (`datetime-local`) dengan tombol preset durasi (`+1 jam`, `+1 hari`, `+7 hari`) dan helper `getDefaultAccessPeriod()`
- Props: startsAt, endsAt, onStartsAtChange, onEndsAtChange, startsAtError, endsAtError
- Contoh: `<AccessPeriodFields startsAt={data.starts_at} endsAt={data.ends_at} onStartsAtChange={...} onEndsAtChange={...} />`

### Avatar
- File: Components/Avatar.jsx
- Kegunaan: avatar bulat berisi inisial nama (`bg-brand-navy-soft text-brand-navy`)
- Props: name, size (sm|md), className
- Contoh: `<Avatar name={user.name} size="md" />`

### Badge
- File: Components/Badge.jsx
- Kegunaan: badge pill generik dengan 5 pilihan tone semantik dan opsi titik indikator
- Props: tone (neutral|navy|ok|warn|danger), dot (boolean, default false), className, children
- Contoh: `<Badge tone="warn">Perlu ditinjau</Badge>`

### BrandLogo
- File: Components/BrandLogo.jsx
- Kegunaan: logo resmi Penerbit dan Percetakan Mediatama (`/images/logo-mediatama.png`) dengan subjudul opsional
- Props: showSubtitle (boolean, default false), className, imgClassName (default `'h-9'`)
- Contoh: `<BrandLogo />`

### Button
- File: Components/Button.jsx
- Kegunaan: semua tombol & link berbentuk tombol (termasuk varian teks `link`)
- Props: variant (primary|secondary|danger|danger-solid|ghost|link), size (md|sm), loading, disabled, href, type, className, children, ...rest
- Contoh: `<Button variant="primary" loading={processing}>Simpan</Button>`

### Card
- File: Components/Card.jsx
- Kegunaan: kartu konten putih berborder dengan opsi judul, deskripsi, dan slot aksi
- Props: title, description, actions, noPadding, className, children
- Contoh: `<Card title="Daftar Video" actions={<Button size="sm">Tambah</Button>}>...</Card>`

### Checkbox
- File: Components/Checkbox.jsx
- Kegunaan: checkbox dengan label dan fokus ring navy
- Props: id, label, className, ...rest
- Contoh: `<Checkbox label="Ingat saya" checked={data.remember} onChange={...} />`

### ConfirmDialog
- File: Components/ConfirmDialog.jsx
- Kegunaan: modal konfirmasi untuk aksi destruktif/penting (hapus, cabut akses)
- Props: open, onClose, title, message, confirmLabel, cancelLabel, onConfirm, processing, variant
- Contoh: `<ConfirmDialog open={open} onClose={() => setOpen(false)} title="Hapus Customer" message="Yakin?" onConfirm={handleDelete} processing={processing} />`

### CountBadge
- File: Components/CountBadge.jsx
- Kegunaan: badge angka ringkas (mis. jumlah permintaan pending di sidebar); otomatis tersembunyi jika `count <= 0`
- Props: count, variant (red|navy|warn), className
- Contoh: `<CountBadge count={pendingRequests} variant="red" />`

### DataList
- File: Components/DataList.jsx
- Kegunaan: container daftar baris (`<ul className="divide-y divide-line">`) di dalam `Card noPadding`
- Props: className, children
- Contoh: `<Card noPadding><DataList>{items.map(...)}</DataList></Card>`

### DataListRow
- File: Components/DataListRow.jsx
- Kegunaan: baris daftar responsif dengan slot konten kiri dan slot `actions` di kanan serta hover `bg-canvas`
- Props: actions (ReactNode opsional), align (center|start, default center), className, children
- Contoh: `<DataListRow actions={<IconButton icon={Pencil} label="Edit" size="sm" />}>...</DataListRow>`

### DateTimeInput
- File: Components/DateTimeInput.jsx
- Kegunaan: input tanggal dan jam (`type="datetime-local"`) dengan label, hint, dan error
- Props: id, label, error, hint, required, className, inputClassName, ...rest
- Contoh: `<DateTimeInput label="Waktu Mulai" value={data.starts_at} onChange={...} error={errors.starts_at} required />`

### DeletedLabel
- File: Components/DeletedLabel.jsx
- Kegunaan: menampilkan nama customer/video yang sudah di-soft-delete (`line-through` + pill "Dihapus")
- Props: name, deleted, className
- Contoh: `<DeletedLabel name={item.customer.name} deleted={item.customer.deleted} />`

### Dropdown
- File: Components/Dropdown.jsx
- Kegunaan: panel dropdown generik yang menutup saat klik di luar, tekan `Esc`, atau setelah navigasi Inertia
- Props: trigger (ReactNode atau `({ open }) => ReactNode`), align (right|left), width (class Tailwind, default `w-64`), className, children
- Contoh: `<Dropdown trigger={<span>Menu</span>} align="right">{({ close }) => ...}</Dropdown>`

### EmptyState
- File: Components/EmptyState.jsx
- Kegunaan: tampilan saat daftar/data kosong dengan ikon, judul, deskripsi, dan tombol aksi opsional
- Props: icon, title, description, action, className
- Contoh: `<EmptyState icon={Film} title="Belum ada video" description="Video akan muncul di sini." action={<Button>Tambah</Button>} />`

### FileInput
- File: Components/FileInput.jsx
- Kegunaan: input pilih file dengan label, hint, dan error
- Props: id, label, error, hint, required, className, inputClassName, ...rest
- Contoh: `<FileInput label="File Video" accept="video/mp4,video/webm" onChange={...} error={errors.file} />`

### FlashToast
- File: Components/FlashToast.jsx
- Kegunaan: notifikasi toast di kanan atas dari shared props `flash.success` / `flash.error` (hilang otomatis 4 detik)
- Props: flash (opsional override untuk testing/showcase; default membaca `usePage().props.flash`)
- Contoh: `<FlashToast />`

### FormField
- File: Components/FormField.jsx
- Kegunaan: wrapper dasar field form (label, tanda wajib `*`, pesan error merah, hint) + helper `inputControlClasses(hasError)`
- Props: id, label, error, hint, required, className, children
- Contoh: `<FormField id="custom" label="Field" error={errors.field}><input ... /></FormField>`

### IconButton
- File: Components/IconButton.jsx
- Kegunaan: tombol ikon bulat (hamburger, logout, Edit/Hapus/Preview di baris tabel) dengan `aria-label` dan `title`
- Props: icon, label, variant (default|danger), size (sm|md), href, type, className, ...rest
- Contoh: `<IconButton icon={Pencil} label="Edit" size="sm" href="/admin/customers/1/edit" />`

### Modal
- File: Components/Modal.jsx
- Kegunaan: dialog overlay yang dapat ditutup lewat tombol X, tombol Esc, atau klik overlay; isi modal otomatis bisa di-scroll jika melebihi `max-h-[calc(100vh-4rem)]`
- Props: open, onClose, title, description, maxWidth, footer, children
- Contoh: `<Modal open={open} onClose={close} title="Setujui Permintaan" footer={<>...</>}>...</Modal>`

### NavGroupLabel
- File: Components/NavGroupLabel.jsx
- Kegunaan: judul grup menu pada sidebar navigasi admin
- Props: children, className
- Contoh: `<NavGroupLabel>Master Data</NavGroupLabel>`

### PageHeader
- File: Components/PageHeader.jsx
- Kegunaan: header halaman berisi judul besar, tanggal hari ini, subjudul, dan slot aksi di kanan
- Props: title, subtitle, actions, showDate, className
- Contoh: `<PageHeader title="Customer" subtitle="Kelola data customer." actions={<Button href="/admin/customers/create">+ Tambah Customer</Button>} />`

### Pagination
- File: Components/Pagination.jsx
- Kegunaan: navigasi halaman dari output paginator Laravel (`preserveScroll`, otomatis tersembunyi jika hanya 1 halaman)
- Props: links, className
- Contoh: `<Pagination links={customers.links} />`

### PillTabs
- File: Components/PillTabs.jsx
- Kegunaan: filter tab berbentuk pill dengan item aktif `bg-brand-navy text-white` dan dukungan angka hitungan opsional
- Props: items (`[{ value, label, count? }]`), value, onChange, aria-label, className
- Contoh: `<PillTabs items={[{ value: 'pending', label: 'Menunggu' }]} value={status} onChange={setStatus} aria-label="Filter status" />`

### SearchInput
- File: Components/SearchInput.jsx
- Kegunaan: input pencarian dengan debounce 300 ms memakai `router.get` (`preserveState`, `replace`)
- Props: initialValue, paramName, placeholder, routeUrl, className
- Contoh: `<SearchInput initialValue={filters.search} placeholder="Cari customer..." />`

### Select
- File: Components/Select.jsx
- Kegunaan: dropdown select dengan label, hint, dan error
- Props: id, label, error, hint, required, className, selectClassName, children, ...rest
- Contoh: `<Select label="Customer" value={data.user_id} onChange={...}><option value="">Pilih</option></Select>`

### StatCard
- File: Components/StatCard.jsx
- Kegunaan: kartu statistik ringkasan dengan label uppercase, ikon bulat, angka besar, badge opsional, dan link aksi
- Props: label, value, icon, caption, href, linkLabel, badge
- Contoh: `<StatCard label="Total Video" value={12} icon={Film} caption="Tersimpan" href="/admin/videos" linkLabel="Kelola →" />`

### StatusBadge
- File: Components/StatusBadge.jsx
- Kegunaan: badge pill dengan titik warna status untuk konteks `access`, `request`, dan `grant`
- Props: type (`access` | `request` | `grant`), value (`none|pending|rejected|scheduled|active|expired|approved|revoked`), className
- Contoh: `<StatusBadge type="access" value="active" />`

### TextInput
- File: Components/TextInput.jsx
- Kegunaan: input teks satu baris (`text`, `email`, `password`, dll.) dengan label, hint, dan error
- Props: id, type, label, error, hint, required, className, inputClassName, ...rest
- Contoh: `<TextInput label="Email" type="email" value={data.email} onChange={...} error={errors.email} required />`

### Textarea
- File: Components/Textarea.jsx
- Kegunaan: input teks multi-baris dengan label, hint, dan error
- Props: id, label, error, hint, required, rows, className, textareaClassName, ...rest
- Contoh: `<Textarea label="Deskripsi" value={data.description} onChange={...} rows={4} />`

### UserMenu
- File: Components/UserMenu.jsx
- Kegunaan: tombol profil (`Avatar` + nama + `ChevronDown`) dan dropdown info akun (nama, email, `Badge` role) + aksi "Lihat panduan" (memicu onboarding tour) + aksi Keluar (`POST /logout`)
- Props: user (opsional override; default membaca `usePage().props.auth.user`), className
- Contoh: `<UserMenu />`

### VideoCard
- File: Components/Video/VideoCard.jsx
- Kegunaan: kartu video katalog customer (thumbnail, judul, deskripsi, `StatusBadge`, info waktu, dan tombol aksi sesuai status akses)
- Props: video (`{ id, title, description, access_status, starts_at, ends_at }`), onRequestAccess (`(video) => void`), isTourTarget (boolean opsional untuk menandai `data-tour` pada kartu pertama)
- Contoh: `<VideoCard video={video} isTourTarget={index === 0} onRequestAccess={openRequestModal} />`

### VideoThumbnail
- File: Components/Video/VideoThumbnail.jsx
- Kegunaan: placeholder thumbnail video gradien navy dengan ikon `PlayCircle` putih di tengah
- Props: size (`sm` | `md` | `lg`, default `md`), onClick (opsional), label (default `'Putar video'`), className
- Contoh: `<VideoThumbnail size="sm" onClick={() => openPreview(video)} />`

---

## Helper (`resources/js/lib/`)

### lib/format.js
- File: lib/format.js
- Kegunaan: fungsi utilitas format tanggal/waktu (`Asia/Jakarta`), ukuran file, dan inisial nama
- Ekspor:
  - `formatDateTime(value)` → `"30 Nov 2026, 20.00"`
  - `formatDate(value)` → `"30 Nov 2026"`
  - `formatToday()` → `"Senin, 30 November 2026"`
  - `formatFileSize(bytes)` → `"12,4 MB"`
  - `initials(name)` → `"BS"`
- Contoh: `formatDateTime(access.ends_at)`

### lib/tours.js & lib/useOnboardingTour.js
- File: lib/tours.js, lib/useOnboardingTour.js
- Kegunaan: definisi langkah onboarding tour (`ADMIN_TOUR_STEPS`, `CUSTOMER_TOUR_STEPS`) dan hook/runner `driver.js` (`useOnboardingTour(role)`, `startOnboardingTour({ role, markComplete })`) dengan filter elemen terlihat, mulai-otomatis saat `tour_completed === false`, dukungan `?tour=1`, dan `POST /tour/complete` saat selesai/dilewati
- Contoh: `useOnboardingTour('admin')`

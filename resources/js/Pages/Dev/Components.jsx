import { useState } from 'react';
import { Head } from '@inertiajs/react';
import { Film, Inbox, KeyRound, Pencil, Plus, Trash2, Users } from 'lucide-react';
import Avatar from '../../Components/Avatar';
import AccessPeriodFields, { getDefaultAccessPeriod } from '../../Components/Access/AccessPeriodFields';
import Badge from '../../Components/Badge';
import BrandLogo from '../../Components/BrandLogo';
import Button from '../../Components/Button';
import Card from '../../Components/Card';
import Checkbox from '../../Components/Checkbox';
import ConfirmDialog from '../../Components/ConfirmDialog';
import CountBadge from '../../Components/CountBadge';
import DataList from '../../Components/DataList';
import DataListRow from '../../Components/DataListRow';
import DateTimeInput from '../../Components/DateTimeInput';
import DeletedLabel from '../../Components/DeletedLabel';
import Dropdown from '../../Components/Dropdown';
import EmptyState from '../../Components/EmptyState';
import FileInput from '../../Components/FileInput';
import FlashToast from '../../Components/FlashToast';
import IconButton from '../../Components/IconButton';
import Modal from '../../Components/Modal';
import NavGroupLabel from '../../Components/NavGroupLabel';
import PageHeader from '../../Components/PageHeader';
import Pagination from '../../Components/Pagination';
import PillTabs from '../../Components/PillTabs';
import SearchInput from '../../Components/SearchInput';
import Select from '../../Components/Select';
import StatCard from '../../Components/StatCard';
import StatusBadge from '../../Components/StatusBadge';
import TextInput from '../../Components/TextInput';
import Textarea from '../../Components/Textarea';
import UserMenu from '../../Components/UserMenu';
import VideoCard from '../../Components/Video/VideoCard';
import VideoThumbnail from '../../Components/Video/VideoThumbnail';
import { formatDate, formatDateTime, formatFileSize, initials } from '../../lib/format';

const DUMMY_LINKS = [
    { url: null, label: '&laquo; Previous', active: false },
    { url: '/dev/components?page=1', label: '1', active: true },
    { url: '/dev/components?page=2', label: '2', active: false },
    { url: '/dev/components?page=3', label: '3', active: false },
    { url: '/dev/components?page=2', label: 'Next &raquo;', active: false },
];

export default function Components() {
    const [modalOpen, setModalOpen] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [demoFlash, setDemoFlash] = useState(null);
    const [rememberDemo, setRememberDemo] = useState(false);
    const [periodDemo, setPeriodDemo] = useState(() => getDefaultAccessPeriod());
    const [pillTabDemo, setPillTabDemo] = useState('pending');

    return (
        <div className="min-h-screen bg-canvas px-4 py-6 lg:px-8 lg:py-8">
            <Head title="Showcase Komponen UI" />
            <FlashToast flash={demoFlash} />

            <div className="mx-auto max-w-6xl space-y-6">
                <PageHeader
                    title="Komponen Dasar UI"
                    subtitle="Halaman sementara FE-02 untuk memeriksa seluruh komponen dan varian badge."
                    actions={
                        <>
                            <Button
                                variant="secondary"
                                onClick={() => setDemoFlash({ error: 'Contoh notifikasi error sementara.' })}
                            >
                                Toast Error
                            </Button>
                            <Button
                                variant="primary"
                                onClick={() => setDemoFlash({ success: 'Contoh notifikasi sukses berhasil tampil.' })}
                            >
                                <Plus className="h-4 w-4" />
                                Toast Sukses
                            </Button>
                        </>
                    }
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        label="Total Customer"
                        value={24}
                        icon={Users}
                        caption="Aktif terdaftar"
                        href="/dev/components"
                        linkLabel="Kelola customer →"
                    />
                    <StatCard
                        label="Total Video"
                        value={12}
                        icon={Film}
                        caption="Tersimpan di private disk"
                        href="/dev/components"
                        linkLabel="Kelola video →"
                    />
                    <StatCard
                        label="Permintaan Menunggu"
                        value={3}
                        icon={Inbox}
                        badge={
                            <span className="rounded-full bg-warn-soft px-2.5 py-0.5 text-xs font-medium text-warn">
                                Perlu ditinjau
                            </span>
                        }
                        caption="Menunggu persetujuan"
                        href="/dev/components"
                        linkLabel="Tinjau →"
                    />
                    <StatCard
                        label="Akses Aktif"
                        value={8}
                        icon={KeyRound}
                        caption="Sedang berlaku"
                        href="/dev/components"
                        linkLabel="Lihat akses →"
                    />
                </div>

                <Card title="BrandLogo, Avatar & Checkbox" description="Komponen identitas brand, avatar inisial, dan checkbox.">
                    <div className="flex flex-wrap items-center justify-between gap-6">
                        <div className="flex flex-wrap items-center gap-6">
                            <BrandLogo />
                            <BrandLogo showSubtitle={false} />
                        </div>
                        <div className="flex items-center gap-3">
                            <Avatar name="Admin Mediatama" size="md" />
                            <Avatar name="Budi Santoso" size="sm" />
                        </div>
                        <Checkbox
                            label="Ingat saya"
                            checked={rememberDemo}
                            onChange={(e) => setRememberDemo(e.target.checked)}
                        />
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-line pt-4">
                        <div className="flex items-center gap-2">
                            <IconButton icon={Pencil} label="Edit" size="sm" />
                            <IconButton icon={Trash2} label="Hapus" size="sm" variant="danger" />
                            <IconButton icon={Plus} label="Tambah" size="md" />
                        </div>
                        <div className="flex items-center gap-2">
                            <CountBadge count={5} variant="red" />
                            <CountBadge count={12} variant="navy" />
                            <CountBadge count={3} variant="warn" />
                        </div>
                        <NavGroupLabel className="mt-0 mb-0">Master Data</NavGroupLabel>
                        <Dropdown trigger={<Button variant="secondary" size="sm">Dropdown</Button>} align="left">
                            {({ close }) => (
                                <button
                                    type="button"
                                    onClick={close}
                                    className="w-full rounded-xl px-3 py-2 text-left text-sm text-ink hover:bg-canvas cursor-pointer"
                                >
                                    Contoh Item
                                </button>
                            )}
                        </Dropdown>
                        <UserMenu
                            user={{
                                name: 'Admin Mediatama',
                                email: 'admin.panjang.sekali@mediatama.test',
                                role: 'admin',
                            }}
                        />
                    </div>
                </Card>

                <Card title="Button" description="Semua varian, ukuran, dan state tombol.">
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-3">
                            <Button variant="primary">Primary</Button>
                            <Button variant="secondary">Secondary</Button>
                            <Button variant="danger">Danger Soft</Button>
                            <Button variant="danger-solid">Danger Solid</Button>
                            <Button variant="ghost">Ghost</Button>
                            <Button variant="primary" loading>Loading</Button>
                            <Button variant="primary" disabled>Disabled</Button>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <Button variant="primary" size="sm">Primary SM</Button>
                            <Button variant="secondary" size="sm">Secondary SM</Button>
                            <Button variant="danger" size="sm">Danger SM</Button>
                            <Button variant="ghost" size="sm">Ghost SM</Button>
                            <Button variant="link" size="sm">Link SM</Button>
                            <Button variant="link" href="/dev/components">Link Href</Button>
                            <Button variant="secondary" size="sm" href="/dev/components">
                                Link Button
                            </Button>
                        </div>
                    </div>
                </Card>

                <Card title="Badge, StatusBadge & DeletedLabel" description="Seluruh tone Badge serta status pada konteks access, request, dan grant.">
                    <div className="space-y-4">
                        <div>
                            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-ink-muted">
                                Badge Generik (tone)
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <Badge tone="neutral">Neutral</Badge>
                                <Badge tone="navy">Navy</Badge>
                                <Badge tone="ok">Ok</Badge>
                                <Badge tone="warn">Perlu ditinjau</Badge>
                                <Badge tone="danger">Danger</Badge>
                                <Badge tone="ok" dot>Dengan dot</Badge>
                            </div>
                        </div>
                        <div>
                            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-ink-muted">
                                Akses Customer (type="access")
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <StatusBadge type="access" value="none" />
                                <StatusBadge type="access" value="pending" />
                                <StatusBadge type="access" value="rejected" />
                                <StatusBadge type="access" value="scheduled" />
                                <StatusBadge type="access" value="active" />
                                <StatusBadge type="access" value="expired" />
                            </div>
                        </div>

                        <div>
                            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-ink-muted">
                                Permintaan (type="request")
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <StatusBadge type="request" value="pending" />
                                <StatusBadge type="request" value="approved" />
                                <StatusBadge type="request" value="rejected" />
                            </div>
                        </div>

                        <div>
                            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-ink-muted">
                                Akses Admin (type="grant")
                            </p>
                            <div className="flex flex-wrap gap-2">
                                <StatusBadge type="grant" value="scheduled" />
                                <StatusBadge type="grant" value="active" />
                                <StatusBadge type="grant" value="expired" />
                                <StatusBadge type="grant" value="revoked" />
                            </div>
                        </div>

                        <div className="border-t border-line pt-4">
                            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-ink-muted">
                                DeletedLabel
                            </p>
                            <div className="flex flex-wrap items-center gap-6 text-sm">
                                <DeletedLabel name="Budi Santoso" deleted={false} />
                                <DeletedLabel name="Sari Wijaya" deleted={true} />
                            </div>
                        </div>
                    </div>
                </Card>

                <Card title="Form Inputs" description="Input standar, validasi error, hint, dan required.">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <TextInput
                            label="Nama Lengkap"
                            placeholder="Masukkan nama lengkap"
                            required
                            hint="Nama akan ditampilkan pada daftar customer."
                        />
                        <TextInput
                            label="Email"
                            type="email"
                            defaultValue="salah-format"
                            required
                            error="Format email tidak valid."
                        />
                        <Select label="Pilih Video" required>
                            <option value="">-- Pilih salah satu --</option>
                            <option value="1">Pelatihan K3 Dasar</option>
                            <option value="2">Orientasi Karyawan Baru</option>
                        </Select>
                        <DateTimeInput label="Waktu Mulai" required />
                        <FileInput
                            label="Upload Video"
                            accept="video/mp4,video/webm"
                            hint="Format MP4 atau WebM, maksimal 50 MB."
                        />
                        <Textarea
                            label="Catatan"
                            placeholder="Tulis catatan tambahan..."
                            rows={2}
                        />
                    </div>
                </Card>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                    <Card title="Modal & ConfirmDialog" description="Tekan tombol untuk membuka modal (tutup dengan X, Esc, atau klik overlay).">
                        <div className="flex flex-wrap gap-3">
                            <Button variant="primary" onClick={() => setModalOpen(true)}>
                                Buka Modal
                            </Button>
                            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                                <Trash2 className="h-4 w-4" />
                                Buka ConfirmDialog
                            </Button>
                        </div>
                    </Card>

                    <Card title="Helper lib/format.js" description="Contoh keluaran formatter tanggal, ukuran file, dan inisial.">
                        <dl className="grid grid-cols-2 gap-3 text-sm">
                            <dt className="text-ink-muted">formatDateTime</dt>
                            <dd className="font-medium text-ink">{formatDateTime('2026-11-30T20:00:00+07:00')}</dd>
                            <dt className="text-ink-muted">formatDate</dt>
                            <dd className="font-medium text-ink">{formatDate('2026-11-30T20:00:00+07:00')}</dd>
                            <dt className="text-ink-muted">formatFileSize</dt>
                            <dd className="font-medium text-ink">{formatFileSize(13002342)}</dd>
                            <dt className="text-ink-muted">initials</dt>
                            <dd className="font-medium text-ink">{initials('Budi Santoso')}</dd>
                        </dl>
                    </Card>
                </div>

                <Card title="SearchInput, DataList, Pagination & EmptyState" description="Komponen daftar baris, navigasi halaman, dan state kosong.">
                    <div className="space-y-6">
                        <SearchInput placeholder="Cari nama atau email customer..." className="max-w-sm" />
                        <div className="overflow-hidden rounded-2xl border border-line">
                            <DataList>
                                <DataListRow
                                    actions={
                                        <>
                                            <IconButton icon={Pencil} label="Edit" size="sm" />
                                            <IconButton icon={Trash2} label="Hapus" variant="danger" size="sm" />
                                        </>
                                    }
                                >
                                    <p className="text-sm font-semibold text-ink">Budi Santoso</p>
                                    <p className="text-xs text-ink-muted">budi@mediatama.test</p>
                                </DataListRow>
                                <DataListRow actions={<StatusBadge type="request" value="pending" />}>
                                    <p className="text-sm font-semibold text-ink">Sari Wulandari</p>
                                    <p className="text-xs text-ink-muted">sari@mediatama.test</p>
                                </DataListRow>
                            </DataList>
                        </div>
                        <Pagination links={DUMMY_LINKS} />
                        <div className="border-t border-line pt-4">
                            <EmptyState
                                icon={Film}
                                title="Belum ada video"
                                description="Video yang diunggah admin akan muncul di halaman ini."
                                action={<Button variant="primary">Tambah Video</Button>}
                            />
                        </div>
                    </div>
                </Card>

                <Card title="VideoThumbnail" description="Placeholder thumbnail video gradien navy dengan ukuran sm, md, lg dan opsi klik.">
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-end gap-4">
                            <div>
                                <p className="mb-1.5 text-xs text-ink-muted">sm (96px)</p>
                                <VideoThumbnail size="sm" />
                            </div>
                            <div>
                                <p className="mb-1.5 text-xs text-ink-muted">md (176px, klik)</p>
                                <VideoThumbnail
                                    size="md"
                                    onClick={() => setDemoFlash({ success: 'Thumbnail video diklik!' })}
                                />
                            </div>
                        </div>
                        <div className="max-w-xs">
                            <p className="mb-1.5 text-xs text-ink-muted">lg (full width container)</p>
                            <VideoThumbnail
                                size="lg"
                                onClick={() => setDemoFlash({ success: 'Thumbnail besar diklik!' })}
                            />
                        </div>
                    </div>
                </Card>

                <Card title="AccessPeriodFields" description="Input rentang waktu akses (Mulai & Selesai) dengan preset durasi.">
                    <AccessPeriodFields
                        startsAt={periodDemo.starts_at}
                        endsAt={periodDemo.ends_at}
                        onStartsAtChange={(starts_at) => setPeriodDemo((prev) => ({ ...prev, starts_at }))}
                        onEndsAtChange={(ends_at) => setPeriodDemo((prev) => ({ ...prev, ends_at }))}
                    />
                </Card>

                <Card title="PillTabs" description="Filter tab berbentuk pill untuk halaman daftar dan katalog.">
                    <PillTabs
                        items={[
                            { value: 'pending', label: 'Menunggu', count: 3 },
                            { value: 'approved', label: 'Disetujui', count: 8 },
                            { value: 'rejected', label: 'Ditolak' },
                            { value: 'all', label: 'Semua' },
                        ]}
                        value={pillTabDemo}
                        onChange={setPillTabDemo}
                        aria-label="Demo filter tab"
                    />
                </Card>

                <Card title="VideoCard" description="Kartu video katalog customer untuk status aktif dan belum ada akses.">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <VideoCard
                            video={{
                                id: 1,
                                title: 'Pelatihan K3 Dasar',
                                description: 'Panduan keselamatan kerja untuk operasional percetakan.',
                                access_status: 'active',
                                ends_at: '2026-12-01T20:00:00+07:00',
                            }}
                        />
                        <VideoCard
                            video={{
                                id: 2,
                                title: 'Orientasi Karyawan Baru',
                                description: 'Pengenalan budaya kerja dan SOP perusahaan.',
                                access_status: 'none',
                            }}
                            onRequestAccess={() => setDemoFlash({ success: 'Modal ajukan akses dibuka!' })}
                        />
                    </div>
                </Card>
            </div>

            <Modal
                open={modalOpen}
                onClose={() => setModalOpen(false)}
                title="Contoh Modal"
                description="Ini adalah contoh dialog modal dengan tombol batal di kiri dan aksi di kanan."
                footer={
                    <>
                        <Button variant="secondary" onClick={() => setModalOpen(false)}>
                            Batal
                        </Button>
                        <Button variant="primary" onClick={() => setModalOpen(false)}>
                            Simpan
                        </Button>
                    </>
                }
            >
                <p className="text-sm text-ink">
                    Konten modal dapat diisi form atau informasi detail lainnya.
                </p>
            </Modal>

            <ConfirmDialog
                open={confirmOpen}
                onClose={() => setConfirmOpen(false)}
                title="Hapus Data"
                message="Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan."
                onConfirm={() => setConfirmOpen(false)}
            />
        </div>
    );
}

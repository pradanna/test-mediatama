import { useMemo, useState } from 'react';
import { Head, useForm, usePage } from '@inertiajs/react';
import { Film, Search } from 'lucide-react';
import Button from '../../Components/Button';
import EmptyState from '../../Components/EmptyState';
import Modal from '../../Components/Modal';
import PageHeader from '../../Components/PageHeader';
import PillTabs from '../../Components/PillTabs';
import SearchInput from '../../Components/SearchInput';
import Textarea from '../../Components/Textarea';
import VideoCard from '../../Components/Video/VideoCard';
import CustomerLayout from '../../Layouts/CustomerLayout';
import { useOnboardingTour } from '../../lib/useOnboardingTour';

export default function Dashboard({ videos = [] }) {
    useOnboardingTour('customer');

    const { auth } = usePage().props;
    const userName = auth?.user?.name ?? 'Customer';

    const [filter, setFilter] = useState('all');
    const [search, setSearch] = useState('');
    const [requestTarget, setRequestTarget] = useState(null);

    const requestForm = useForm({
        message: '',
    });

    const filterItems = useMemo(() => {
        const watchableCount = videos.filter((v) => v.access_status === 'active').length;
        const waitingCount = videos.filter(
            (v) => v.access_status === 'pending' || v.access_status === 'scheduled',
        ).length;

        return [
            { value: 'all', label: 'Semua', count: videos.length },
            { value: 'watchable', label: 'Bisa ditonton', count: watchableCount },
            { value: 'waiting', label: 'Menunggu', count: waitingCount },
        ];
    }, [videos]);

    const filteredVideos = useMemo(() => {
        const query = search.trim().toLowerCase();

        return videos.filter((v) => {
            if (filter === 'watchable' && v.access_status !== 'active') {
                return false;
            }
            if (filter === 'waiting' && v.access_status !== 'pending' && v.access_status !== 'scheduled') {
                return false;
            }
            if (query) {
                const title = (v.title ?? '').toLowerCase();
                const description = (v.description ?? '').toLowerCase();
                return title.includes(query) || description.includes(query);
            }
            return true;
        });
    }, [videos, filter, search]);

    const openRequestModal = (video) => {
        requestForm.setData({ message: '' });
        requestForm.clearErrors();
        setRequestTarget(video);
    };

    const closeRequestModal = () => {
        setRequestTarget(null);
        requestForm.clearErrors();
    };

    const handleRequestSubmit = (e) => {
        e.preventDefault();
        if (!requestTarget) return;

        requestForm.post(`/videos/${requestTarget.id}/request`, {
            preserveScroll: true,
            onSuccess: () => closeRequestModal(),
        });
    };

    return (
        <>
            <Head title="Katalog Video" />

            <div className="space-y-6">
                <PageHeader
                    title={`Halo, ${userName}`}
                    subtitle="Ajukan akses untuk menonton video. Akses berlaku sesuai waktu yang ditentukan admin."
                />

                {videos.length > 0 && (
                    <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
                        <div data-tour="catalog-filter" className="inline-block">
                            <PillTabs
                                items={filterItems}
                                value={filter}
                                onChange={setFilter}
                                aria-label="Filter katalog video"
                            />
                        </div>

                        <SearchInput
                            value={search}
                            onChange={setSearch}
                            placeholder="Cari judul atau deskripsi video..."
                            className="w-full sm:max-w-xs"
                        />
                    </div>
                )}

                {videos.length === 0 ? (
                    <div className="rounded-2xl border border-line bg-surface p-6">
                        <EmptyState
                            icon={Film}
                            title="Belum ada video"
                            description="Video yang tersedia untuk ditonton akan muncul di halaman ini."
                        />
                    </div>
                ) : filteredVideos.length === 0 ? (
                    <div className="rounded-2xl border border-line bg-surface p-6">
                        <EmptyState
                            icon={search.trim() ? Search : Film}
                            title={search.trim() ? 'Video tidak ditemukan' : 'Tidak ada video di kategori ini'}
                            description={
                                search.trim()
                                    ? 'Tidak ada video yang cocok dengan kata kunci pencarian Anda.'
                                    : 'Coba pilih filter lain untuk melihat seluruh daftar video.'
                            }
                            action={
                                <Button
                                    variant="secondary"
                                    onClick={() => {
                                        setFilter('all');
                                        setSearch('');
                                    }}
                                >
                                    Tampilkan semua
                                </Button>
                            }
                        />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 wide:grid-cols-4 wide:gap-6">
                        {filteredVideos.map((video, index) => (
                            <VideoCard
                                key={video.id}
                                video={video}
                                isTourTarget={index === 0}
                                onRequestAccess={openRequestModal}
                            />
                        ))}
                    </div>
                )}
            </div>

            <Modal
                open={Boolean(requestTarget)}
                onClose={closeRequestModal}
                title="Ajukan Akses Video"
                description="Permintaan akan ditinjau oleh admin sebelum Anda dapat menonton video."
                footer={
                    <>
                        <Button
                            variant="secondary"
                            onClick={closeRequestModal}
                            disabled={requestForm.processing}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            form="request-access-form"
                            variant="primary"
                            loading={requestForm.processing}
                        >
                            Kirim Permintaan
                        </Button>
                    </>
                }
            >
                {requestTarget && (
                    <form id="request-access-form" onSubmit={handleRequestSubmit} className="space-y-4">
                        <div className="rounded-xl border border-line bg-surface-muted p-3.5">
                            <p className="text-xs font-medium uppercase tracking-wider text-ink-muted">
                                Video
                            </p>
                            <p className="mt-1 text-sm font-semibold text-ink">{requestTarget.title}</p>
                        </div>

                        <Textarea
                            label="Pesan untuk Admin (Opsional)"
                            placeholder="Contoh: untuk materi pelatihan minggu ini"
                            value={requestForm.data.message}
                            onChange={(e) => requestForm.setData('message', e.target.value)}
                            error={requestForm.errors.message}
                            rows={3}
                        />
                    </form>
                )}
            </Modal>
        </>
    );
}

Dashboard.layout = (page) => <CustomerLayout>{page}</CustomerLayout>;

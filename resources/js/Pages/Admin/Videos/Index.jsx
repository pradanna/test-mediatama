import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Film, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import Button from '../../../Components/Button';
import Card from '../../../Components/Card';
import ConfirmDialog from '../../../Components/ConfirmDialog';
import DataList from '../../../Components/DataList';
import DataListRow from '../../../Components/DataListRow';
import EmptyState from '../../../Components/EmptyState';
import IconButton from '../../../Components/IconButton';
import Modal from '../../../Components/Modal';
import PageHeader from '../../../Components/PageHeader';
import Pagination from '../../../Components/Pagination';
import VideoThumbnail from '../../../Components/Video/VideoThumbnail';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatDate, formatFileSize } from '../../../lib/format';

export default function Index({ videos = {} }) {
    const items = videos?.data ?? [];
    const links = videos?.links ?? [];

    const [previewVideo, setPreviewVideo] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const handleDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/admin/videos/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    return (
        <>
            <Head title="Video" />

            <PageHeader
                title="Video"
                subtitle="Kelola materi video yang diunggah ke penyimpanan privat."
                actions={
                    <Button variant="primary" href="/admin/videos/create">
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Tambah Video
                    </Button>
                }
            />

            <Card noPadding>
                {items.length === 0 ? (
                    <EmptyState
                        icon={Film}
                        title="Belum ada video"
                        description="Unggah video pertama agar customer dapat mengajukan izin menonton."
                        action={
                            <Button variant="primary" href="/admin/videos/create">
                                <Plus className="h-4 w-4" aria-hidden="true" />
                                Tambah Video
                            </Button>
                        }
                    />
                ) : (
                    <DataList>
                        {items.map((video) => (
                            <DataListRow
                                key={video.id}
                                actions={
                                    <>
                                        <IconButton
                                            icon={Play}
                                            label={`Pratinjau ${video.title}`}
                                            size="sm"
                                            onClick={() => setPreviewVideo(video)}
                                        />
                                        <IconButton
                                            icon={Pencil}
                                            label={`Edit ${video.title}`}
                                            size="sm"
                                            href={`/admin/videos/${video.id}/edit`}
                                        />
                                        <IconButton
                                            icon={Trash2}
                                            label={`Hapus ${video.title}`}
                                            variant="danger"
                                            size="sm"
                                            onClick={() => setDeleteTarget(video)}
                                        />
                                    </>
                                }
                            >
                                <div className="flex min-w-0 items-center gap-4">
                                    <VideoThumbnail
                                        size="sm"
                                        src={video.thumbnail_url}
                                        alt={video.title}
                                        onClick={() => setPreviewVideo(video)}
                                        label={`Putar pratinjau ${video.title}`}
                                    />
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-ink">
                                            {video.title}
                                        </p>
                                        <p className="mt-0.5 text-xs text-ink-muted">
                                            {formatFileSize(video.size)} · Diunggah {formatDate(video.created_at)}
                                        </p>
                                    </div>
                                </div>
                            </DataListRow>
                        ))}
                    </DataList>
                )}
            </Card>

            <Pagination links={links} className="mt-6" />

            <Modal
                open={Boolean(previewVideo)}
                onClose={() => setPreviewVideo(null)}
                title={previewVideo?.title ?? 'Pratinjau Video'}
                maxWidth="max-w-3xl"
            >
                {previewVideo && (
                    <div className="overflow-hidden rounded-xl bg-ink">
                        <video
                            key={previewVideo.id}
                            controls
                            autoPlay
                            src={previewVideo.stream_url}
                            className="aspect-video w-full"
                        />
                    </div>
                )}
            </Modal>

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                title="Hapus Video"
                message={
                    deleteTarget
                        ? `Hapus video ${deleteTarget.title}? Video tidak bisa ditonton lagi, akses aktifnya dicabut, dan permintaan yang menunggu otomatis ditolak.`
                        : ''
                }
                confirmLabel="Hapus"
                onConfirm={handleDelete}
                processing={deleting}
            />
        </>
    );
}

Index.layout = (page) => <AdminLayout>{page}</AdminLayout>;

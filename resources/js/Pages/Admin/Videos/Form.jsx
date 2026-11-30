import { useRef, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { FileVideo, UploadCloud } from 'lucide-react';
import Button from '../../../Components/Button';
import Card from '../../../Components/Card';
import ImageInput from '../../../Components/ImageInput';
import PageHeader from '../../../Components/PageHeader';
import TextInput from '../../../Components/TextInput';
import Textarea from '../../../Components/Textarea';
import VideoThumbnail from '../../../Components/Video/VideoThumbnail';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatFileSize } from '../../../lib/format';

const ALLOWED_EXTENSIONS = ['mp4', 'webm'];

export default function Form({ video = null, max_size_mb = 50, thumbnail_max_size_mb = 2 }) {
    const isEdit = Boolean(video);
    const fileInputRef = useRef(null);
    const [clientFileError, setClientFileError] = useState('');

    const { data, setData, post, processing, progress, errors } = useForm({
        _method: isEdit ? 'put' : undefined,
        title: video?.title ?? '',
        description: video?.description ?? '',
        file: null,
        thumbnail: null,
        remove_thumbnail: false,
    });

    const validateFile = (file) => {
        if (!file) {
            if (!isEdit) {
                return 'File video wajib dipilih.';
            }
            return '';
        }

        const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
        if (!ALLOWED_EXTENSIONS.includes(ext)) {
            return 'Format file harus MP4 atau WebM.';
        }

        const maxBytes = max_size_mb * 1024 * 1024;
        if (file.size > maxBytes) {
            return `Ukuran file (${formatFileSize(file.size)}) melebihi batas maksimal ${max_size_mb} MB.`;
        }

        return '';
    };

    const handleFileChange = (event) => {
        const file = event.target.files?.[0] ?? null;
        setData('file', file);
        setClientFileError(file ? validateFile(file) : '');
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const validationError = validateFile(data.file);
        if (validationError) {
            setClientFileError(validationError);
            return;
        }

        setClientFileError('');

        if (isEdit) {
            post(`/admin/videos/${video.id}`, {
                forceFormData: true,
            });
        } else {
            post('/admin/videos', {
                forceFormData: true,
            });
        }
    };

    const fileError = clientFileError || errors.file;

    return (
        <>
            <Head title={isEdit ? 'Edit Video' : 'Tambah Video'} />

            <PageHeader
                title={isEdit ? 'Edit Video' : 'Tambah Video'}
                subtitle={
                    isEdit
                        ? `Perbarui informasi atau file video "${video.title}".`
                        : 'Unggah video baru ke penyimpanan privat Mediatama.'
                }
            />

            <div className="max-w-2xl">
                <Card>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <TextInput
                            label="Judul Video"
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            error={errors.title}
                            placeholder="Contoh: Pelatihan Kurikulum Merdeka Bagian 1"
                            required
                            autoFocus
                        />

                        <Textarea
                            label="Deskripsi"
                            value={data.description}
                            onChange={(e) => setData('description', e.target.value)}
                            error={errors.description}
                            placeholder="Deskripsi singkat isi video (opsional)"
                            rows={4}
                        />

                        <div className="space-y-3">
                            <ImageInput
                                label="Thumbnail (opsional)"
                                value={data.thumbnail}
                                currentUrl={video?.thumbnail_url ?? null}
                                removed={data.remove_thumbnail}
                                maxSizeMb={thumbnail_max_size_mb}
                                error={errors.thumbnail}
                                onChange={(thumbnail) =>
                                    setData((prev) => ({
                                        ...prev,
                                        thumbnail,
                                        remove_thumbnail: false,
                                    }))
                                }
                                onRemove={() =>
                                    setData((prev) => ({
                                        ...prev,
                                        thumbnail: null,
                                        remove_thumbnail: true,
                                    }))
                                }
                            />

                            {!data.thumbnail && (!video?.thumbnail_url || data.remove_thumbnail) && (
                                <div className="flex items-center gap-3 rounded-xl border border-line bg-canvas px-3.5 py-2.5">
                                    <VideoThumbnail size="sm" />
                                    <p className="text-xs text-ink-muted">
                                        Video ini memakai thumbnail default.
                                    </p>
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-ink mb-1.5">
                                {isEdit ? 'Ganti File Video (Opsional)' : 'File Video'}
                                {!isEdit && <span className="text-danger ml-0.5">*</span>}
                            </label>

                            {isEdit && video?.original_name && (
                                <div className="mb-3 flex items-center gap-2.5 rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs text-ink-muted">
                                    <FileVideo className="h-4 w-4 shrink-0 text-brand-navy" aria-hidden="true" />
                                    <span className="truncate font-medium text-ink">
                                        File saat ini: {video.original_name}
                                    </span>
                                    {video.size && (
                                        <span className="shrink-0">({formatFileSize(video.size)})</span>
                                    )}
                                </div>
                            )}

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".mp4,.webm,video/mp4,video/webm"
                                onChange={handleFileChange}
                                className="sr-only"
                            />

                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className={`flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy cursor-pointer ${
                                    fileError
                                        ? 'border-danger bg-danger-soft/40'
                                        : 'border-line bg-canvas/50 hover:border-brand-navy hover:bg-brand-navy-soft/30'
                                }`}
                            >
                                <UploadCloud className="h-8 w-8 text-ink-muted mb-2" aria-hidden="true" />
                                {data.file ? (
                                    <>
                                        <p className="text-sm font-semibold text-ink">{data.file.name}</p>
                                        <p className="mt-0.5 text-xs text-ink-muted">
                                            {formatFileSize(data.file.size)} · Klik untuk mengganti file
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <p className="text-sm font-medium text-ink">
                                            Klik untuk memilih file video
                                        </p>
                                        <p className="mt-1 text-xs text-ink-muted">
                                            Format MP4 atau WebM, maksimal {max_size_mb} MB
                                        </p>
                                    </>
                                )}
                            </button>

                            {fileError && (
                                <p className="mt-1.5 text-xs text-danger">{fileError}</p>
                            )}
                        </div>

                        {processing && progress && (
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs text-ink-muted">
                                    <span>Mengunggah video...</span>
                                    <span className="font-medium text-ink">{progress.percentage}%</span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-canvas">
                                    <div
                                        className="h-full rounded-full bg-brand-navy transition-all duration-150"
                                        style={{ width: `${progress.percentage}%` }}
                                    />
                                </div>
                            </div>
                        )}

                        <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
                            <Button variant="secondary" href="/admin/videos" disabled={processing}>
                                Batal
                            </Button>
                            <Button type="submit" variant="primary" loading={processing}>
                                {isEdit ? 'Simpan Perubahan' : 'Unggah Video'}
                            </Button>
                        </div>
                    </form>
                </Card>
            </div>
        </>
    );
}

Form.layout = (page) => <AdminLayout>{page}</AdminLayout>;

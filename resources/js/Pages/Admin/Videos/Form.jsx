import { useEffect, useRef, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import Button from '../../../Components/Button';
import Card from '../../../Components/Card';
import ImageInput from '../../../Components/ImageInput';
import PageHeader from '../../../Components/PageHeader';
import ProgressBar from '../../../Components/ProgressBar';
import TextInput from '../../../Components/TextInput';
import Textarea from '../../../Components/Textarea';
import VideoCard from '../../../Components/Video/VideoCard';
import VideoFileInput from '../../../Components/Video/VideoFileInput';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatFileSize } from '../../../lib/format';
import { captureVideoThumbnail } from '../../../lib/videoFrame';

const ALLOWED_EXTENSIONS = ['mp4', 'webm'];

export default function Form({ video = null, max_size_mb = 50, thumbnail_max_size_mb = 2 }) {
    const isEdit = Boolean(video);
    const manualThumbRef = useRef(false);
    const [clientFileError, setClientFileError] = useState('');
    const [selectedThumbUrl, setSelectedThumbUrl] = useState(null);

    const { data, setData, post, processing, progress, errors } = useForm({
        _method: isEdit ? 'put' : undefined,
        title: video?.title ?? '',
        description: video?.description ?? '',
        file: null,
        thumbnail: null,
        remove_thumbnail: false,
    });

    useEffect(() => {
        if (!data.thumbnail || !(data.thumbnail instanceof File)) {
            setSelectedThumbUrl(null);
            return undefined;
        }

        const objectUrl = URL.createObjectURL(data.thumbnail);
        setSelectedThumbUrl(objectUrl);

        return () => {
            URL.revokeObjectURL(objectUrl);
        };
    }, [data.thumbnail]);

    const liveThumbnailUrl =
        selectedThumbUrl || (!data.remove_thumbnail ? video?.thumbnail_url ?? null : null);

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

    const handleFileChange = async (event) => {
        const file = event.target.files?.[0] ?? null;
        setData('file', file);
        const validationError = file ? validateFile(file) : '';
        setClientFileError(validationError);

        const hasExistingThumb = Boolean(isEdit && video?.thumbnail_url && !data.remove_thumbnail);
        if (!file || validationError || manualThumbRef.current || hasExistingThumb) {
            return;
        }

        const autoThumb = await captureVideoThumbnail(file, thumbnail_max_size_mb);
        if (autoThumb && !manualThumbRef.current) {
            setData((prev) => ({
                ...prev,
                thumbnail: autoThumb,
                remove_thumbnail: false,
            }));
        }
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
                breadcrumbs={[
                    { label: 'Video', href: '/admin/videos' },
                    { label: isEdit ? 'Edit Video' : 'Tambah Video' },
                ]}
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
                <div className="lg:col-span-2">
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

                            <ImageInput
                                label="Thumbnail (opsional)"
                                value={data.thumbnail}
                                currentUrl={video?.thumbnail_url ?? null}
                                removed={data.remove_thumbnail}
                                maxSizeMb={thumbnail_max_size_mb}
                                error={errors.thumbnail}
                                onChange={(thumbnail) => {
                                    manualThumbRef.current = Boolean(thumbnail);
                                    setData((prev) => ({
                                        ...prev,
                                        thumbnail,
                                        remove_thumbnail: false,
                                    }));
                                }}
                                onRemove={() => {
                                    manualThumbRef.current = true;
                                    setData((prev) => ({
                                        ...prev,
                                        thumbnail: null,
                                        remove_thumbnail: true,
                                    }));
                                }}
                            />

                            <VideoFileInput
                                label={isEdit ? 'Ganti File Video (Opsional)' : 'File Video'}
                                file={data.file}
                                currentFileName={isEdit ? video?.original_name : null}
                                currentFileSize={isEdit ? video?.size : null}
                                maxSizeMb={max_size_mb}
                                required={!isEdit}
                                error={fileError}
                                onChange={handleFileChange}
                            />

                            {processing && progress && (
                                <ProgressBar
                                    percentage={progress.percentage}
                                    label="Mengunggah video..."
                                />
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

                <div className="lg:sticky lg:top-6">
                    <Card
                        title="Pratinjau Tampilan"
                        description="Tampilan kartu video di katalog customer."
                    >
                        <div className="space-y-3">
                            <div className="pointer-events-none">
                                <VideoCard
                                    video={{
                                        id: video?.id ?? 0,
                                        title: data.title.trim() || 'Judul Video',
                                        description:
                                            data.description.trim() ||
                                            'Deskripsi singkat video akan tampil di sini.',
                                        access_status: 'active',
                                        thumbnail_url: liveThumbnailUrl,
                                        ends_at: null,
                                    }}
                                />
                            </div>
                            {!liveThumbnailUrl && (
                                <p className="text-xs text-ink-muted">
                                    Video ini memakai thumbnail default.
                                </p>
                            )}
                        </div>
                    </Card>
                </div>
            </div>
        </>
    );
}

Form.layout = (page) => <AdminLayout>{page}</AdminLayout>;

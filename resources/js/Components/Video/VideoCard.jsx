import { router } from '@inertiajs/react';
import { Clock, Play } from 'lucide-react';
import Button from '../Button';
import StatusBadge from '../StatusBadge';
import VideoThumbnail from './VideoThumbnail';
import { formatDateTime } from '../../lib/format';

function getTimeInfo(video) {
    switch (video.access_status) {
        case 'pending':
            return 'Menunggu persetujuan admin';
        case 'rejected':
            return 'Permintaan sebelumnya ditolak';
        case 'scheduled':
            return video.starts_at ? `Mulai ${formatDateTime(video.starts_at)}` : 'Terjadwal';
        case 'active':
            return video.ends_at ? `Berakhir ${formatDateTime(video.ends_at)}` : 'Sedang aktif';
        case 'expired':
            return video.ends_at ? `Berakhir ${formatDateTime(video.ends_at)}` : 'Akses berakhir';
        default:
            return null;
    }
}

export default function VideoCard({ video, onRequestAccess, isTourTarget = false }) {
    const status = video.access_status ?? 'none';
    const isActive = status === 'active';
    const timeInfo = getTimeInfo(video);
    const watchUrl = `/videos/${video.id}/watch`;

    const handleWatch = () => {
        router.visit(watchUrl);
    };

    return (
        <article
            data-tour={isTourTarget ? 'video-card' : undefined}
            className={`flex flex-col rounded-2xl border bg-surface p-5 transition-colors ${
                isActive ? 'border-line border-t-4 border-t-ok' : 'border-line'
            }`}
        >
            <VideoThumbnail
                size="lg"
                src={video.thumbnail_url}
                alt={video.title}
                onClick={isActive ? handleWatch : null}
                label={isActive ? `Tonton ${video.title}` : undefined}
            />

            <div className="mt-4 flex flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                    <div data-tour={isTourTarget ? 'video-status' : undefined}>
                        <StatusBadge type="access" value={status} />
                    </div>
                </div>

                <h3 className="mt-3 line-clamp-2 text-lg font-semibold text-ink">
                    {video.title}
                </h3>

                <p className="mt-1.5 line-clamp-2 flex-1 text-sm text-ink-muted">
                    {video.description || 'Tidak ada deskripsi untuk video ini.'}
                </p>

                <div className="mt-4 border-t border-line pt-4 space-y-3">
                    {timeInfo && (
                        <p className="flex items-center gap-1.5 text-xs text-ink-muted">
                            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{timeInfo}</span>
                        </p>
                    )}

                    <div data-tour={isTourTarget ? 'video-action' : undefined}>
                        {status === 'active' && (
                            <Button variant="primary" href={watchUrl} className="w-full">
                                <Play className="h-4 w-4" aria-hidden="true" />
                                Tonton
                            </Button>
                        )}
                        {status === 'none' && (
                            <Button
                                variant="primary"
                                onClick={() => onRequestAccess?.(video)}
                                className="w-full"
                            >
                                Ajukan Akses
                            </Button>
                        )}
                        {(status === 'rejected' || status === 'expired') && (
                            <Button
                                variant="primary"
                                onClick={() => onRequestAccess?.(video)}
                                className="w-full"
                            >
                                Ajukan Ulang
                            </Button>
                        )}
                        {status === 'pending' && (
                            <Button variant="secondary" disabled className="w-full">
                                Menunggu
                            </Button>
                        )}
                        {status === 'scheduled' && (
                            <Button variant="secondary" disabled className="w-full">
                                Belum dimulai
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
}

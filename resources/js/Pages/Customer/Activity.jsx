import { Head, router } from '@inertiajs/react';
import { History } from 'lucide-react';
import ActivityTypeBadge from '../../Components/Admin/ActivityTypeBadge';
import Button from '../../Components/Button';
import DeletedLabel from '../../Components/DeletedLabel';
import EmptyState from '../../Components/EmptyState';
import FilterBar from '../../Components/FilterBar';
import PageHeader from '../../Components/PageHeader';
import ResponsiveDataView from '../../Components/ResponsiveDataView';
import Select from '../../Components/Select';
import CustomerLayout from '../../Layouts/CustomerLayout';
import { ACTIVITY_TYPES, renderActivitySentence } from '../../lib/activityTypes';
import { formatDateTime, formatRelative } from '../../lib/format';

const FALLBACK_TYPES = Object.entries(ACTIVITY_TYPES).map(([value, meta]) => ({
    value,
    label: meta.label,
}));

function getActorLabel(item) {
    if (item.actor) {
        return typeof item.actor === 'string' ? item.actor : item.actor?.name;
    }

    if (item.type === 'request_created') return 'Anda';
    if (item.type === 'access_expired') return 'Sistem';
    return 'Admin';
}

export default function Activity({ logs = {}, filters = {}, videos = [], types = [] }) {
    const activeFilters = {
        video: filters?.video ? String(filters.video) : '',
        type: filters?.type ?? '',
    };

    const hasActiveFilter = Boolean(activeFilters.video || activeFilters.type);
    const typeOptions = types.length > 0 ? types : FALLBACK_TYPES;

    const applyFilter = (key, value) => {
        const next = { ...activeFilters, [key]: value };
        const query = Object.fromEntries(
            Object.entries(next).filter(([, val]) => val !== '' && val !== null && val !== undefined),
        );

        router.get('/my-activity', query, {
            preserveState: true,
            replace: true,
        });
    };

    const resetFilters = () => {
        router.get('/my-activity', {}, { preserveState: true, replace: true });
    };

    const renderDetails = (item) => {
        const hasPeriod = Boolean(item.period?.starts_at && item.period?.ends_at);
        const actorLabel = getActorLabel(item);

        return (
            <div className="max-w-[280px] space-y-0.5 text-xs text-ink-muted">
                <p className="text-ink-faint">Oleh: {actorLabel}</p>
                {item.note && (
                    <p className="truncate text-ink" title={item.note}>
                        “{item.note}”
                    </p>
                )}
                {hasPeriod && (
                    <p className="truncate">
                        {formatDateTime(item.period.starts_at)} – {formatDateTime(item.period.ends_at)}
                    </p>
                )}
            </div>
        );
    };

    const columns = [
        {
            key: 'at',
            header: 'Waktu',
            className: 'whitespace-nowrap',
            render: (item) => (
                <div>
                    <div className="text-xs font-medium text-ink">{formatDateTime(item.at)}</div>
                    <div className="text-[11px] text-ink-faint">{formatRelative(item.at)}</div>
                </div>
            ),
        },
        {
            key: 'type',
            header: 'Jenis',
            className: 'whitespace-nowrap',
            render: (item) => <ActivityTypeBadge type={item.type} />,
        },
        {
            key: 'video',
            header: 'Video',
            render: (item) => (
                <span
                    className="block max-w-[240px] wide:max-w-[320px] truncate font-medium text-ink"
                    title={item.video?.title ?? '-'}
                >
                    <DeletedLabel
                        name={item.video?.title ?? '-'}
                        deleted={Boolean(item.video?.deleted)}
                    />
                </span>
            ),
        },
        {
            key: 'details',
            header: 'Keterangan',
            secondary: true,
            render: renderDetails,
        },
    ];

    return (
        <>
            <Head title="Riwayat" />

            <PageHeader
                title="Riwayat"
                subtitle="Catatan pengajuan dan akses video Anda."
            />

            <FilterBar hasActiveFilter={hasActiveFilter} onReset={resetFilters}>
                <Select
                    label="Video"
                    value={activeFilters.video}
                    onChange={(e) => applyFilter('video', e.target.value)}
                    className="w-full lg:w-64"
                >
                    <option value="">Semua video</option>
                    {videos.map((video) => (
                        <option key={video.id} value={String(video.id)}>
                            {video.title}
                            {video.deleted ? ' (Dihapus)' : ''}
                        </option>
                    ))}
                </Select>

                <Select
                    label="Jenis"
                    value={activeFilters.type}
                    onChange={(e) => applyFilter('type', e.target.value)}
                    className="w-full lg:w-52"
                >
                    <option value="">Semua jenis</option>
                    {typeOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </Select>
            </FilterBar>

            <ResponsiveDataView
                paginator={logs}
                propName="logs"
                resetKey={`${activeFilters.video}:${activeFilters.type}`}
                columns={columns}
                empty={
                    <div className="p-6">
                        <EmptyState
                            icon={History}
                            title={hasActiveFilter ? 'Tidak ada riwayat sesuai filter' : 'Belum ada riwayat.'}
                            description={
                                hasActiveFilter
                                    ? 'Coba ubah atau reset filter untuk melihat semua catatan riwayat.'
                                    : 'Pengajuan dan akses video Anda akan tercatat di sini.'
                            }
                            action={
                                hasActiveFilter ? (
                                    <Button variant="secondary" onClick={resetFilters}>
                                        Reset filter
                                    </Button>
                                ) : (
                                    <Button variant="primary" href="/dashboard">
                                        Lihat Video
                                    </Button>
                                )
                            }
                        />
                    </div>
                }
                renderCard={(item) => {
                    const hasPeriod = Boolean(item.period?.starts_at && item.period?.ends_at);
                    const actorLabel = getActorLabel(item);

                    return (
                        <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <ActivityTypeBadge type={item.type} />
                                <span className="text-xs text-ink-faint">{formatRelative(item.at)}</span>
                            </div>

                            <p className="text-sm text-ink">
                                {renderActivitySentence({
                                    type: item.type,
                                    customer: item.customer,
                                    video: item.video,
                                    perspective: 'customer',
                                })}
                            </p>

                            <p className="text-xs text-ink-faint">
                                {formatDateTime(item.at)} · Oleh: {actorLabel}
                            </p>

                            {(item.note || hasPeriod) && (
                                <div className="rounded-xl bg-surface-muted px-3 py-2 text-xs text-ink-muted space-y-0.5">
                                    {item.note && <p className="text-ink">“{item.note}”</p>}
                                    {hasPeriod && (
                                        <p>
                                            {formatDateTime(item.period.starts_at)} –{' '}
                                            {formatDateTime(item.period.ends_at)}
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                }}
            />
        </>
    );
}

Activity.layout = (page) => <CustomerLayout>{page}</CustomerLayout>;

import { Head, router } from '@inertiajs/react';
import { History } from 'lucide-react';
import ActivityTypeBadge from '../../../Components/Admin/ActivityTypeBadge';
import DeletedLabel from '../../../Components/DeletedLabel';
import EmptyState from '../../../Components/EmptyState';
import FilterBar from '../../../Components/FilterBar';
import PageHeader from '../../../Components/PageHeader';
import ResponsiveDataView from '../../../Components/ResponsiveDataView';
import Select from '../../../Components/Select';
import TextInput from '../../../Components/TextInput';
import AdminLayout from '../../../Layouts/AdminLayout';
import { ACTIVITY_TYPES, renderActivitySentence } from '../../../lib/activityTypes';
import { formatDateTime, formatRelative } from '../../../lib/format';

const FALLBACK_TYPES = Object.entries(ACTIVITY_TYPES).map(([value, meta]) => ({
    value,
    label: meta.label,
}));

export default function Index({
    logs = {},
    filters = {},
    customers = [],
    videos = [],
    types = [],
}) {
    const activeFilters = {
        customer: filters?.customer ? String(filters.customer) : '',
        video: filters?.video ? String(filters.video) : '',
        type: filters?.type ?? '',
        from: filters?.from ?? '',
        to: filters?.to ?? '',
    };

    const hasActiveFilter = Object.values(activeFilters).some(Boolean);
    const typeOptions = types.length > 0 ? types : FALLBACK_TYPES;

    const applyFilter = (key, value) => {
        const next = { ...activeFilters, [key]: value };
        const query = Object.fromEntries(
            Object.entries(next).filter(([, val]) => val !== '' && val !== null && val !== undefined),
        );

        router.get('/admin/logs', query, {
            preserveState: true,
            replace: true,
        });
    };

    const resetFilters = () => {
        router.get('/admin/logs', {}, { preserveState: true, replace: true });
    };

    const renderNoteAndPeriod = (item) => {
        const hasPeriod = Boolean(item.period?.starts_at && item.period?.ends_at);
        if (!item.note && !hasPeriod) {
            return <span className="text-xs text-ink-faint">-</span>;
        }

        return (
            <div className="max-w-[240px] space-y-0.5 text-xs text-ink-muted">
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
            key: 'customer',
            header: 'Customer',
            render: (item) => (
                <span className="font-semibold text-ink">
                    <DeletedLabel
                        name={item.customer?.name ?? '-'}
                        deleted={Boolean(item.customer?.deleted)}
                        label="Tidak aktif"
                    />
                </span>
            ),
        },
        {
            key: 'video',
            header: 'Video',
            render: (item) => (
                <span
                    className="block max-w-[200px] wide:max-w-[260px] truncate font-medium text-ink"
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
            key: 'actor',
            header: 'Oleh',
            className: 'whitespace-nowrap text-xs text-ink-muted',
            render: (item) => item.actor?.name ?? 'Sistem',
        },
        {
            key: 'note',
            header: 'Keterangan',
            secondary: true,
            render: renderNoteAndPeriod,
        },
    ];

    return (
        <>
            <Head title="Log Aktivitas" />

            <PageHeader
                title="Log Aktivitas"
                subtitle="Riwayat permintaan dan akses video seluruh customer."
            />

            <FilterBar hasActiveFilter={hasActiveFilter} onReset={resetFilters}>
                <Select
                    label="Customer"
                    value={activeFilters.customer}
                    onChange={(e) => applyFilter('customer', e.target.value)}
                    className="w-full sm:w-48"
                >
                    <option value="">Semua customer</option>
                    {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.deleted ? `${c.name} (tidak aktif)` : c.name}
                        </option>
                    ))}
                </Select>

                <Select
                    label="Video"
                    value={activeFilters.video}
                    onChange={(e) => applyFilter('video', e.target.value)}
                    className="w-full sm:w-48"
                >
                    <option value="">Semua video</option>
                    {videos.map((v) => (
                        <option key={v.id} value={v.id}>
                            {v.deleted ? `${v.title} (dihapus)` : v.title}
                        </option>
                    ))}
                </Select>

                <Select
                    label="Jenis"
                    value={activeFilters.type}
                    onChange={(e) => applyFilter('type', e.target.value)}
                    className="w-full sm:w-44"
                >
                    <option value="">Semua jenis</option>
                    {typeOptions.map((t) => (
                        <option key={t.value} value={t.value}>
                            {t.label}
                        </option>
                    ))}
                </Select>

                <TextInput
                    label="Dari"
                    type="date"
                    value={activeFilters.from}
                    onChange={(e) => applyFilter('from', e.target.value)}
                    className="w-full sm:w-40"
                />

                <TextInput
                    label="Sampai"
                    type="date"
                    value={activeFilters.to}
                    onChange={(e) => applyFilter('to', e.target.value)}
                    className="w-full sm:w-40"
                />
            </FilterBar>

            <ResponsiveDataView
                paginator={logs}
                propName="logs"
                rowKey={(row) => row.key ?? row.id}
                resetKey={JSON.stringify(activeFilters)}
                columns={columns}
                empty={
                    <EmptyState
                        icon={History}
                        title={
                            hasActiveFilter
                                ? 'Tidak ada aktivitas yang cocok dengan filter.'
                                : 'Belum ada aktivitas.'
                        }
                        description={
                            hasActiveFilter
                                ? 'Coba ubah atau reset filter untuk melihat riwayat lainnya.'
                                : 'Aktivitas pengajuan, persetujuan, dan masa akses akan tercatat di sini.'
                        }
                    />
                }
                renderCard={(item) => (
                    <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <ActivityTypeBadge type={item.type} />
                            <span className="text-xs text-ink-faint">
                                {formatRelative(item.at)}
                            </span>
                        </div>

                        <p className="text-sm text-ink-muted leading-snug">
                            {renderActivitySentence({
                                type: item.type,
                                customer: item.customer,
                                video: item.video,
                            })}
                        </p>

                        <p className="text-xs text-ink-muted">
                            {formatDateTime(item.at)} · Oleh: {item.actor?.name ?? 'Sistem'}
                        </p>

                        {(item.note || (item.period?.starts_at && item.period?.ends_at)) && (
                            <div className="rounded-xl bg-surface-muted px-3 py-2 text-xs text-ink-muted space-y-0.5">
                                {item.note && <p className="text-ink">“{item.note}”</p>}
                                {item.period?.starts_at && item.period?.ends_at && (
                                    <p>
                                        {formatDateTime(item.period.starts_at)} –{' '}
                                        {formatDateTime(item.period.ends_at)}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                )}
            />
        </>
    );
}

Index.layout = (page) => <AdminLayout>{page}</AdminLayout>;

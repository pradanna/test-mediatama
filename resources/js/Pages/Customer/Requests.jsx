import { useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import { Inbox, Search } from 'lucide-react';
import Button from '../../Components/Button';
import DeletedLabel from '../../Components/DeletedLabel';
import EmptyState from '../../Components/EmptyState';
import PageHeader from '../../Components/PageHeader';
import PillTabs from '../../Components/PillTabs';
import ResponsiveDataView from '../../Components/ResponsiveDataView';
import SearchInput from '../../Components/SearchInput';
import StatusBadge from '../../Components/StatusBadge';
import CustomerLayout from '../../Layouts/CustomerLayout';
import { formatDateTime } from '../../lib/format';

const STATUS_TABS = [
    { value: 'all', label: 'Semua' },
    { value: 'pending', label: 'Menunggu' },
    { value: 'approved', label: 'Disetujui' },
    { value: 'rejected', label: 'Ditolak' },
];

export default function Requests({ requests = {} }) {
    const [statusFilter, setStatusFilter] = useState('all');
    const [search, setSearch] = useState('');

    const hasActiveFilter = statusFilter !== 'all' || search.trim() !== '';

    const activePaginator = useMemo(() => {
        if (!hasActiveFilter) {
            return requests;
        }

        const query = search.trim().toLowerCase();
        const filtered = (requests?.data ?? []).filter((item) => {
            if (statusFilter !== 'all' && item.status !== statusFilter) {
                return false;
            }
            if (!query) {
                return true;
            }
            const title = (item.video?.title ?? '').toLowerCase();
            const message = (item.message ?? '').toLowerCase();
            const note = (item.admin_note ?? '').toLowerCase();
            return title.includes(query) || message.includes(query) || note.includes(query);
        });

        return {
            ...requests,
            data: filtered,
            current_page: 1,
            last_page: 1,
            from: filtered.length > 0 ? 1 : 0,
            to: filtered.length,
            total: filtered.length,
            next_page_url: null,
            links: [],
        };
    }, [requests, hasActiveFilter, statusFilter, search]);

    const columns = [
        {
            key: 'video',
            header: 'Video',
            render: (item) => (
                <span className="block max-w-[240px] wide:max-w-[320px] truncate font-semibold text-ink" title={item.video?.title ?? 'Video'}>
                    <DeletedLabel
                        name={item.video?.title ?? 'Video'}
                        deleted={Boolean(item.video?.deleted)}
                    />
                </span>
            ),
        },
        {
            key: 'message',
            header: 'Pesan',
            secondary: true,
            render: (item) => (
                <span
                    className="block max-w-[240px] truncate text-ink-muted"
                    title={item.message ?? ''}
                >
                    {item.message || '-'}
                </span>
            ),
        },
        {
            key: 'created_at',
            header: 'Diajukan',
            className: 'whitespace-nowrap text-xs text-ink-muted',
            render: (item) => formatDateTime(item.created_at),
        },
        {
            key: 'status',
            header: 'Status',
            className: 'whitespace-nowrap',
            render: (item) => <StatusBadge type="request" value={item.status} />,
        },
        {
            key: 'review',
            header: 'Catatan Admin / Direview',
            render: (item) => {
                if (!item.reviewed_at && !item.admin_note) {
                    return <span className="text-xs text-ink-faint">-</span>;
                }
                return (
                    <div className="max-w-[260px] text-xs text-ink-muted">
                        {item.admin_note && (
                            <p className="truncate font-medium text-ink" title={item.admin_note}>
                                {item.admin_note}
                            </p>
                        )}
                        {item.reviewed_at && <p>{formatDateTime(item.reviewed_at)}</p>}
                    </div>
                );
            },
        },
    ];

    return (
        <>
            <Head title="Permintaan Saya" />

            <PageHeader
                title="Permintaan Saya"
                subtitle="Riwayat pengajuan izin menonton video Anda."
            />

            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <PillTabs
                    items={STATUS_TABS}
                    value={statusFilter}
                    onChange={setStatusFilter}
                    aria-label="Filter status permintaan"
                />

                <SearchInput
                    value={search}
                    onChange={setSearch}
                    placeholder="Cari judul video atau pesan..."
                    className="w-full sm:max-w-xs"
                />
            </div>

            <ResponsiveDataView
                paginator={activePaginator}
                propName="requests"
                resetKey={`${statusFilter}-${search}`}
                columns={columns}
                empty={
                    <EmptyState
                        icon={hasActiveFilter ? Search : Inbox}
                        title={hasActiveFilter ? 'Permintaan tidak ditemukan' : 'Belum ada permintaan'}
                        description={
                            hasActiveFilter
                                ? 'Tidak ada permintaan yang cocok dengan filter atau pencarian Anda.'
                                : 'Anda belum pernah mengajukan izin menonton video.'
                        }
                        action={
                            hasActiveFilter ? (
                                <Button
                                    variant="secondary"
                                    onClick={() => {
                                        setStatusFilter('all');
                                        setSearch('');
                                    }}
                                >
                                    Reset Filter
                                </Button>
                            ) : (
                                <Button variant="primary" href="/dashboard">
                                    Lihat Video
                                </Button>
                            )
                        }
                    />
                }
                renderCard={(item) => (
                    <div className="space-y-2.5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                            <DeletedLabel
                                name={item.video?.title ?? 'Video'}
                                deleted={Boolean(item.video?.deleted)}
                                className="text-sm font-semibold text-ink"
                            />
                            <StatusBadge type="request" value={item.status} />
                        </div>

                        <p className="text-xs text-ink-muted">
                            Diajukan {formatDateTime(item.created_at)}
                        </p>

                        {item.message && (
                            <p className="text-sm text-ink-muted break-words">
                                “{item.message}”
                            </p>
                        )}

                        {(item.reviewed_at || item.admin_note) && (
                            <div className="rounded-xl bg-surface-muted px-3.5 py-2 text-xs text-ink-muted">
                                {item.reviewed_at && (
                                    <span>Direview {formatDateTime(item.reviewed_at)}</span>
                                )}
                                {item.reviewed_at && item.admin_note && <span> · </span>}
                                {item.admin_note && (
                                    <span>
                                        Catatan admin:{' '}
                                        <span className="font-medium text-ink">
                                            {item.admin_note}
                                        </span>
                                    </span>
                                )}
                            </div>
                        )}
                    </div>
                )}
            />
        </>
    );
}

Requests.layout = (page) => <CustomerLayout>{page}</CustomerLayout>;

import { useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { CalendarClock, Inbox } from 'lucide-react';
import ApproveRequestModal from '../../../Components/Access/ApproveRequestModal';
import RejectRequestModal from '../../../Components/Access/RejectRequestModal';
import Button from '../../../Components/Button';
import DeletedLabel from '../../../Components/DeletedLabel';
import EmptyState from '../../../Components/EmptyState';
import PageHeader from '../../../Components/PageHeader';
import PillTabs from '../../../Components/PillTabs';
import ResponsiveDataView from '../../../Components/ResponsiveDataView';
import SearchInput from '../../../Components/SearchInput';
import StatusBadge from '../../../Components/StatusBadge';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatDateTime } from '../../../lib/format';

const STATUS_TABS = [
    { value: 'pending', label: 'Menunggu' },
    { value: 'approved', label: 'Disetujui' },
    { value: 'rejected', label: 'Ditolak' },
    { value: 'all', label: 'Semua' },
];

export default function Index({ requests, filters = {} }) {
    const activeStatus = filters?.status ?? 'pending';

    const [search, setSearch] = useState('');
    const [expandedIds, setExpandedIds] = useState({});
    const [approveTarget, setApproveTarget] = useState(null);
    const [rejectTarget, setRejectTarget] = useState(null);

    const filteredPaginator = useMemo(() => {
        const keyword = search.trim().toLowerCase();
        if (!keyword) return requests;

        const filteredData = (requests?.data ?? []).filter((item) =>
            (item.customer?.name ?? '').toLowerCase().includes(keyword),
        );

        return {
            ...requests,
            data: filteredData,
            from: filteredData.length > 0 ? 1 : null,
            to: filteredData.length,
            total: filteredData.length,
            next_page_url: null,
        };
    }, [requests, search]);

    const handleTabChange = (status) => {
        router.get('/admin/requests', { status }, { preserveState: true, replace: true });
    };

    const toggleExpandMessage = (id) => {
        setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const canReviewRow = (item) => {
        const isDeletedRow = Boolean(item.customer?.deleted || item.video?.deleted);
        return item.status === 'pending' && !isDeletedRow;
    };

    const renderReviewActions = (item) => (
        <div className="inline-flex items-center justify-end gap-2">
            <Button variant="primary" size="sm" onClick={() => setApproveTarget(item)}>
                Setujui
            </Button>
            <Button variant="danger" size="sm" onClick={() => setRejectTarget(item)}>
                Tolak
            </Button>
        </div>
    );

    const columns = [
        {
            key: 'customer',
            header: 'Customer',
            render: (item) => (
                <span className="font-semibold text-ink">
                    <DeletedLabel
                        name={item.customer?.name ?? '-'}
                        deleted={item.customer?.deleted}
                        label="Tidak aktif"
                    />
                </span>
            ),
        },
        {
            key: 'video',
            header: 'Video',
            render: (item) => (
                <span className="block max-w-[200px] wide:max-w-[260px] truncate font-medium text-ink" title={item.video?.title ?? '-'}>
                    <DeletedLabel
                        name={item.video?.title ?? '-'}
                        deleted={item.video?.deleted}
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
                    className="block max-w-[220px] truncate text-ink-muted"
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
            key: 'admin_note',
            header: 'Catatan Admin',
            secondary: true,
            render: (item) => (
                <span
                    className="block max-w-[200px] truncate text-xs text-ink-muted"
                    title={item.admin_note ?? ''}
                >
                    {item.admin_note || '-'}
                </span>
            ),
        },
        {
            key: 'actions',
            header: 'Aksi',
            align: 'right',
            className: 'whitespace-nowrap',
            render: (item) =>
                canReviewRow(item) ? (
                    renderReviewActions(item)
                ) : (
                    <span className="text-xs text-ink-faint">-</span>
                ),
        },
    ];

    return (
        <>
            <Head title="Permintaan Akses" />

            <div className="space-y-6">
                <PageHeader
                    title="Permintaan Akses"
                    subtitle="Tinjau permintaan menonton video dari customer dan tentukan masa berlaku akses."
                />

                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <PillTabs
                        items={STATUS_TABS}
                        value={activeStatus}
                        onChange={handleTabChange}
                        aria-label="Filter status permintaan"
                    />

                    <SearchInput
                        value={search}
                        onChange={setSearch}
                        placeholder="Cari nama customer..."
                        className="w-full sm:w-72"
                    />
                </div>

                <ResponsiveDataView
                    paginator={filteredPaginator}
                    propName="requests"
                    resetKey={`${activeStatus}:${search.trim()}`}
                    columns={columns}
                    empty={
                        <div className="p-6">
                            <EmptyState
                                icon={Inbox}
                                title={
                                    search.trim()
                                        ? 'Nama customer tidak ditemukan'
                                        : 'Tidak ada permintaan'
                                }
                                description={
                                    search.trim()
                                        ? `Tidak ada permintaan dari "${search.trim()}" pada halaman ini.`
                                        : activeStatus === 'pending'
                                          ? 'Semua permintaan akses sudah ditinjau.'
                                          : 'Belum ada data permintaan untuk filter ini.'
                                }
                                action={
                                    search.trim() ? (
                                        <Button variant="secondary" onClick={() => setSearch('')}>
                                            Reset pencarian
                                        </Button>
                                    ) : null
                                }
                            />
                        </div>
                    }
                    renderCard={(item) => {
                        const isExpanded = Boolean(expandedIds[item.id]);
                        const hasLongMessage = Boolean(item.message && item.message.length > 85);

                        return (
                            <div className="space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-sm font-semibold text-ink">
                                        <DeletedLabel
                                            name={item.customer?.name ?? '-'}
                                            deleted={item.customer?.deleted}
                                            label="Tidak aktif"
                                        />
                                    </span>
                                    <StatusBadge type="request" value={item.status} />
                                </div>

                                <p className="text-sm font-medium text-ink">
                                    <DeletedLabel
                                        name={item.video?.title ?? '-'}
                                        deleted={item.video?.deleted}
                                    />
                                </p>

                                <p className="text-xs text-ink-faint">
                                    Diajukan {formatDateTime(item.created_at)}
                                </p>

                                {item.message && (
                                    <div className="text-sm text-ink-muted">
                                        <p
                                            title={item.message}
                                            className={isExpanded ? 'whitespace-pre-line' : 'line-clamp-2'}
                                        >
                                            “{item.message}”
                                        </p>
                                        {hasLongMessage && (
                                            <button
                                                type="button"
                                                onClick={() => toggleExpandMessage(item.id)}
                                                className="mt-0.5 text-xs font-medium text-brand-navy hover:underline cursor-pointer"
                                            >
                                                {isExpanded ? 'Ringkas pesan' : 'Lihat pesan penuh'}
                                            </button>
                                        )}
                                    </div>
                                )}

                                {item.status !== 'pending' && (item.reviewed_at || item.admin_note) && (
                                    <div className="rounded-xl bg-surface-muted px-3 py-2 text-xs text-ink-muted space-y-0.5">
                                        {item.reviewed_at && (
                                            <div className="flex items-center gap-1">
                                                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                                                <span>Ditinjau {formatDateTime(item.reviewed_at)}</span>
                                            </div>
                                        )}
                                        {item.admin_note && <p>Catatan: {item.admin_note}</p>}
                                    </div>
                                )}

                                {canReviewRow(item) && (
                                    <div className="flex justify-end border-t border-line pt-2.5">
                                        {renderReviewActions(item)}
                                    </div>
                                )}
                            </div>
                        );
                    }}
                />
            </div>

            <ApproveRequestModal
                request={approveTarget}
                onClose={() => setApproveTarget(null)}
            />

            <RejectRequestModal
                request={rejectTarget}
                onClose={() => setRejectTarget(null)}
            />
        </>
    );
}

Index.layout = (page) => <AdminLayout>{page}</AdminLayout>;

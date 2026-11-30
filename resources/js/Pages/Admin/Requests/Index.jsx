import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { CalendarClock, Inbox } from 'lucide-react';
import ApproveRequestModal from '../../../Components/Access/ApproveRequestModal';
import RejectRequestModal from '../../../Components/Access/RejectRequestModal';
import Button from '../../../Components/Button';
import Card from '../../../Components/Card';
import DataList from '../../../Components/DataList';
import DataListRow from '../../../Components/DataListRow';
import DeletedLabel from '../../../Components/DeletedLabel';
import EmptyState from '../../../Components/EmptyState';
import PageHeader from '../../../Components/PageHeader';
import Pagination from '../../../Components/Pagination';
import PillTabs from '../../../Components/PillTabs';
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
    const items = requests?.data ?? [];

    const [expandedIds, setExpandedIds] = useState({});
    const [approveTarget, setApproveTarget] = useState(null);
    const [rejectTarget, setRejectTarget] = useState(null);

    const handleTabChange = (status) => {
        router.get('/admin/requests', { status }, { preserveState: true, replace: true });
    };

    const toggleExpandMessage = (id) => {
        setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    return (
        <>
            <Head title="Permintaan Akses" />

            <div className="space-y-6">
                <PageHeader
                    title="Permintaan Akses"
                    subtitle="Tinjau permintaan menonton video dari customer dan tentukan masa berlaku akses."
                />

                <PillTabs
                    items={STATUS_TABS}
                    value={activeStatus}
                    onChange={handleTabChange}
                    aria-label="Filter status permintaan"
                />

                <Card noPadding>
                    {items.length === 0 ? (
                        <div className="p-6">
                            <EmptyState
                                icon={Inbox}
                                title="Tidak ada permintaan"
                                description={
                                    activeStatus === 'pending'
                                        ? 'Semua permintaan akses sudah ditinjau.'
                                        : 'Belum ada data permintaan untuk filter ini.'
                                }
                            />
                        </div>
                    ) : (
                        <DataList>
                            {items.map((item) => {
                                const isExpanded = Boolean(expandedIds[item.id]);
                                const isDeletedRow = Boolean(item.customer?.deleted || item.video?.deleted);
                                const canReview = item.status === 'pending' && !isDeletedRow;
                                const hasLongMessage = Boolean(item.message && item.message.length > 85);

                                return (
                                    <DataListRow
                                        key={item.id}
                                        actions={
                                            canReview ? (
                                                <>
                                                    <Button
                                                        variant="primary"
                                                        size="sm"
                                                        onClick={() => setApproveTarget(item)}
                                                    >
                                                        Setujui
                                                    </Button>
                                                    <Button
                                                        variant="danger"
                                                        size="sm"
                                                        onClick={() => setRejectTarget(item)}
                                                    >
                                                        Tolak
                                                    </Button>
                                                </>
                                            ) : null
                                        }
                                    >
                                        <div className="space-y-1.5">
                                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                                <span className="text-sm font-semibold text-ink">
                                                    <DeletedLabel
                                                        name={item.customer?.name ?? '-'}
                                                        deleted={item.customer?.deleted}
                                                    />
                                                </span>
                                                <StatusBadge type="request" value={item.status} />
                                                <span className="text-xs text-ink-faint">
                                                    {formatDateTime(item.created_at)}
                                                </span>
                                            </div>

                                            <p className="text-sm font-medium text-ink">
                                                <DeletedLabel
                                                    name={item.video?.title ?? '-'}
                                                    deleted={item.video?.deleted}
                                                />
                                            </p>

                                            {item.message && (
                                                <div className="text-sm text-ink-muted">
                                                    <p
                                                        title={item.message}
                                                        className={isExpanded ? 'whitespace-pre-line' : 'line-clamp-1'}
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
                                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs text-ink-muted">
                                                    {item.reviewed_at && (
                                                        <span className="inline-flex items-center gap-1">
                                                            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                                                            Ditinjau {formatDateTime(item.reviewed_at)}
                                                        </span>
                                                    )}
                                                    {item.admin_note && (
                                                        <span>Catatan: {item.admin_note}</span>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </DataListRow>
                                );
                            })}
                        </DataList>
                    )}
                </Card>

                <Pagination links={requests?.links} />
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

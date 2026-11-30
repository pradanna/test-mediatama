import { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { CalendarClock, Inbox } from 'lucide-react';
import AccessPeriodFields, { getDefaultAccessPeriod } from '../../../Components/Access/AccessPeriodFields';
import Button from '../../../Components/Button';
import Card from '../../../Components/Card';
import DataList from '../../../Components/DataList';
import DataListRow from '../../../Components/DataListRow';
import DeletedLabel from '../../../Components/DeletedLabel';
import EmptyState from '../../../Components/EmptyState';
import Modal from '../../../Components/Modal';
import PageHeader from '../../../Components/PageHeader';
import Pagination from '../../../Components/Pagination';
import PillTabs from '../../../Components/PillTabs';
import StatusBadge from '../../../Components/StatusBadge';
import Textarea from '../../../Components/Textarea';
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
    const [clientEndsAtError, setClientEndsAtError] = useState(null);

    const approveForm = useForm({
        starts_at: '',
        ends_at: '',
        admin_note: '',
    });

    const rejectForm = useForm({
        admin_note: '',
    });

    const handleTabChange = (status) => {
        router.get('/admin/requests', { status }, { preserveState: true, replace: true });
    };

    const toggleExpandMessage = (id) => {
        setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const openApproveModal = (item) => {
        const defaults = getDefaultAccessPeriod();
        approveForm.setData({
            starts_at: defaults.starts_at,
            ends_at: defaults.ends_at,
            admin_note: '',
        });
        approveForm.clearErrors();
        setClientEndsAtError(null);
        setApproveTarget(item);
    };

    const closeApproveModal = () => {
        setApproveTarget(null);
        setClientEndsAtError(null);
        approveForm.clearErrors();
    };

    const handleApproveSubmit = (e) => {
        e.preventDefault();
        if (!approveTarget) return;

        const startMs = Date.parse(approveForm.data.starts_at);
        const endMs = Date.parse(approveForm.data.ends_at);

        if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
            setClientEndsAtError('Waktu selesai harus lebih besar dari waktu mulai.');
            return;
        }

        setClientEndsAtError(null);
        approveForm.post(`/admin/requests/${approveTarget.id}/approve`, {
            preserveScroll: true,
            onSuccess: () => closeApproveModal(),
        });
    };

    const openRejectModal = (item) => {
        rejectForm.setData({ admin_note: '' });
        rejectForm.clearErrors();
        setRejectTarget(item);
    };

    const closeRejectModal = () => {
        setRejectTarget(null);
        rejectForm.clearErrors();
    };

    const handleRejectSubmit = (e) => {
        e.preventDefault();
        if (!rejectTarget) return;

        rejectForm.post(`/admin/requests/${rejectTarget.id}/reject`, {
            preserveScroll: true,
            onSuccess: () => closeRejectModal(),
        });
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
                                                        onClick={() => openApproveModal(item)}
                                                    >
                                                        Setujui
                                                    </Button>
                                                    <Button
                                                        variant="danger"
                                                        size="sm"
                                                        onClick={() => openRejectModal(item)}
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

            <Modal
                open={Boolean(approveTarget)}
                onClose={closeApproveModal}
                title="Setujui Permintaan Akses"
                description="Tentukan rentang waktu aktif agar customer dapat menonton video ini."
                footer={
                    <>
                        <Button
                            variant="secondary"
                            onClick={closeApproveModal}
                            disabled={approveForm.processing}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            form="approve-request-form"
                            variant="primary"
                            loading={approveForm.processing}
                        >
                            Setujui Akses
                        </Button>
                    </>
                }
            >
                {approveTarget && (
                    <form id="approve-request-form" onSubmit={handleApproveSubmit} className="space-y-4">
                        <div className="rounded-xl border border-line bg-canvas p-3.5 text-sm space-y-1">
                            <p className="font-semibold text-ink">{approveTarget.customer?.name}</p>
                            <p className="text-ink-muted">{approveTarget.video?.title}</p>
                            {approveTarget.message && (
                                <p className="pt-1 text-xs text-ink-muted">
                                    Pesan: “{approveTarget.message}”
                                </p>
                            )}
                        </div>

                        <AccessPeriodFields
                            startsAt={approveForm.data.starts_at}
                            endsAt={approveForm.data.ends_at}
                            onStartsAtChange={(value) => {
                                setClientEndsAtError(null);
                                approveForm.setData('starts_at', value);
                            }}
                            onEndsAtChange={(value) => {
                                setClientEndsAtError(null);
                                approveForm.setData('ends_at', value);
                            }}
                            startsAtError={approveForm.errors.starts_at}
                            endsAtError={clientEndsAtError || approveForm.errors.ends_at}
                        />

                        <Textarea
                            label="Catatan Admin (Opsional)"
                            placeholder="Contoh: Akses berlaku selama sesi pelatihan."
                            value={approveForm.data.admin_note}
                            onChange={(e) => approveForm.setData('admin_note', e.target.value)}
                            error={approveForm.errors.admin_note}
                            rows={2}
                        />
                    </form>
                )}
            </Modal>

            <Modal
                open={Boolean(rejectTarget)}
                onClose={closeRejectModal}
                title="Tolak Permintaan Akses"
                description="Customer dapat melihat alasan penolakan dan mengajukan permintaan ulang."
                footer={
                    <>
                        <Button
                            variant="secondary"
                            onClick={closeRejectModal}
                            disabled={rejectForm.processing}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            form="reject-request-form"
                            variant="danger-solid"
                            loading={rejectForm.processing}
                        >
                            Tolak Permintaan
                        </Button>
                    </>
                }
            >
                {rejectTarget && (
                    <form id="reject-request-form" onSubmit={handleRejectSubmit} className="space-y-4">
                        <div className="rounded-xl border border-line bg-canvas p-3.5 text-sm space-y-1">
                            <p className="font-semibold text-ink">{rejectTarget.customer?.name}</p>
                            <p className="text-ink-muted">{rejectTarget.video?.title}</p>
                        </div>

                        <Textarea
                            label="Alasan Penolakan (Opsional)"
                            placeholder="Tulis alasan penolakan untuk customer..."
                            value={rejectForm.data.admin_note}
                            onChange={(e) => rejectForm.setData('admin_note', e.target.value)}
                            error={rejectForm.errors.admin_note}
                            rows={3}
                        />
                    </form>
                )}
            </Modal>
        </>
    );
}

Index.layout = (page) => <AdminLayout>{page}</AdminLayout>;

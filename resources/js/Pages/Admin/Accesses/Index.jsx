import { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { CalendarRange, KeyRound, Pencil, Plus, X } from 'lucide-react';
import AccessPeriodFields, { getDefaultAccessPeriod } from '../../../Components/Access/AccessPeriodFields';
import EditAccessModal from '../../../Components/Access/EditAccessModal';
import Button from '../../../Components/Button';
import ConfirmDialog from '../../../Components/ConfirmDialog';
import DeletedLabel from '../../../Components/DeletedLabel';
import EmptyState from '../../../Components/EmptyState';
import IconButton from '../../../Components/IconButton';
import Modal from '../../../Components/Modal';
import PageHeader from '../../../Components/PageHeader';
import ResponsiveDataView from '../../../Components/ResponsiveDataView';
import Select from '../../../Components/Select';
import StatusBadge from '../../../Components/StatusBadge';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatDateTime } from '../../../lib/format';

export default function Index({ accesses, customers = [], videos = [], filtered_customer = null }) {
    const [grantOpen, setGrantOpen] = useState(false);
    const [editTarget, setEditTarget] = useState(null);
    const [revokeTarget, setRevokeTarget] = useState(null);
    const [revoking, setRevoking] = useState(false);
    const [clientEndsAtError, setClientEndsAtError] = useState(null);

    const grantForm = useForm({
        user_id: '',
        video_id: '',
        starts_at: '',
        ends_at: '',
    });

    const openGrantModal = () => {
        const defaults = getDefaultAccessPeriod();
        const prefilledUserId =
            filtered_customer && !filtered_customer.deleted ? String(filtered_customer.id) : '';
        grantForm.setData({
            user_id: prefilledUserId,
            video_id: '',
            starts_at: defaults.starts_at,
            ends_at: defaults.ends_at,
        });
        grantForm.clearErrors();
        setClientEndsAtError(null);
        setGrantOpen(true);
    };

    const closeGrantModal = () => {
        setGrantOpen(false);
        setClientEndsAtError(null);
        grantForm.clearErrors();
    };

    const handleGrantSubmit = (e) => {
        e.preventDefault();
        const startMs = Date.parse(grantForm.data.starts_at);
        const endMs = Date.parse(grantForm.data.ends_at);

        if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs <= startMs) {
            setClientEndsAtError('Waktu selesai harus lebih besar dari waktu mulai.');
            return;
        }

        setClientEndsAtError(null);
        grantForm.post('/admin/accesses', {
            preserveScroll: true,
            onSuccess: () => closeGrantModal(),
        });
    };

    const handleRevokeConfirm = () => {
        if (!revokeTarget) return;

        router.post(
            `/admin/accesses/${revokeTarget.id}/revoke`,
            {},
            {
                preserveScroll: true,
                onStart: () => setRevoking(true),
                onFinish: () => setRevoking(false),
                onSuccess: () => setRevokeTarget(null),
            },
        );
    };

    const isEditableRow = (item) => Boolean(item.editable);

    const canRevokeRow = (item) => {
        const isDeletedRow = Boolean(item.customer?.deleted || item.video?.deleted);
        return !isDeletedRow && (item.status === 'scheduled' || item.status === 'active');
    };

    const renderRowActions = (item) => {
        const editable = isEditableRow(item);
        const revocable = canRevokeRow(item);

        if (!editable && !revocable) {
            return <span className="text-xs text-ink-faint">-</span>;
        }

        return (
            <div className="inline-flex items-center justify-end gap-2">
                {editable && (
                    <IconButton
                        icon={Pencil}
                        label="Edit periode"
                        size="sm"
                        onClick={() => setEditTarget(item)}
                    />
                )}
                {revocable && (
                    <Button variant="danger" size="sm" onClick={() => setRevokeTarget(item)}>
                        Batalkan
                    </Button>
                )}
            </div>
        );
    };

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
                <span className="block max-w-[220px] wide:max-w-[280px] truncate font-medium text-ink" title={item.video?.title ?? '-'}>
                    <DeletedLabel
                        name={item.video?.title ?? '-'}
                        deleted={item.video?.deleted}
                    />
                </span>
            ),
        },
        {
            key: 'starts_at',
            header: 'Mulai',
            className: 'whitespace-nowrap text-xs text-ink-muted',
            render: (item) => formatDateTime(item.starts_at),
        },
        {
            key: 'ends_at',
            header: 'Selesai',
            className: 'whitespace-nowrap text-xs text-ink-muted',
            render: (item) => (
                <div>
                    <div>{formatDateTime(item.ends_at)}</div>
                    {item.revoked_at && (
                        <div className="text-danger">Dibatalkan {formatDateTime(item.revoked_at)}</div>
                    )}
                </div>
            ),
        },
        {
            key: 'status',
            header: 'Status',
            className: 'whitespace-nowrap',
            render: (item) => <StatusBadge type="grant" value={item.status} />,
        },
        {
            key: 'actions',
            header: 'Aksi',
            align: 'right',
            className: 'whitespace-nowrap',
            render: renderRowActions,
        },
    ];

    return (
        <>
            <Head title="Akses Video" />

            <div className="space-y-6">
                <PageHeader
                    title="Akses Video"
                    subtitle="Kelola hak akses menonton video yang diberikan kepada customer."
                    actions={
                        <Button variant="primary" onClick={openGrantModal}>
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            Beri Akses
                        </Button>
                    }
                />

                {filtered_customer && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-sm">
                        <span className="text-ink-muted">
                            Menampilkan akses untuk:{' '}
                            <strong className="font-semibold text-ink">
                                <DeletedLabel
                                    name={filtered_customer.name}
                                    deleted={filtered_customer.deleted}
                                    label="Tidak aktif"
                                />
                            </strong>
                        </span>
                        <Button variant="ghost" size="sm" href="/admin/accesses">
                            <X className="h-3.5 w-3.5" aria-hidden="true" />
                            Hapus filter
                        </Button>
                    </div>
                )}

                <ResponsiveDataView
                    paginator={accesses}
                    propName="accesses"
                    resetKey={filtered_customer?.id ?? null}
                    columns={columns}
                    empty={
                        <div className="p-6">
                            <EmptyState
                                icon={KeyRound}
                                title={
                                    filtered_customer
                                        ? 'Customer ini belum memiliki akses video.'
                                        : 'Belum ada akses video'
                                }
                                description={
                                    filtered_customer
                                        ? 'Berikan akses video ke customer ini atau hapus filter untuk melihat semua akses.'
                                        : 'Berikan akses langsung kepada customer atau setujui permintaan yang masuk.'
                                }
                                action={
                                    !filtered_customer?.deleted && (
                                        <Button variant="primary" onClick={openGrantModal}>
                                            <Plus className="h-4 w-4" aria-hidden="true" />
                                            Beri Akses
                                        </Button>
                                    )
                                }
                            />
                        </div>
                    }
                    renderCard={(item) => (
                        <div className="space-y-2.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-sm font-semibold text-ink">
                                    <DeletedLabel
                                        name={item.customer?.name ?? '-'}
                                        deleted={item.customer?.deleted}
                                        label="Tidak aktif"
                                    />
                                </span>
                                <StatusBadge type="grant" value={item.status} />
                            </div>

                            <p className="text-sm font-medium text-ink">
                                <DeletedLabel
                                    name={item.video?.title ?? '-'}
                                    deleted={item.video?.deleted}
                                />
                            </p>

                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                                <span className="inline-flex items-center gap-1.5">
                                    <CalendarRange className="h-3.5 w-3.5" aria-hidden="true" />
                                    {formatDateTime(item.starts_at)} – {formatDateTime(item.ends_at)}
                                </span>
                                {item.revoked_at && (
                                    <span className="text-danger">
                                        Dibatalkan {formatDateTime(item.revoked_at)}
                                    </span>
                                )}
                            </div>

                            {(isEditableRow(item) || canRevokeRow(item)) && (
                                <div className="flex justify-end border-t border-line pt-2.5">
                                    {renderRowActions(item)}
                                </div>
                            )}
                        </div>
                    )}
                />
            </div>

            <Modal
                open={grantOpen}
                onClose={closeGrantModal}
                title="Beri Akses Video"
                description="Berikan akses langsung kepada customer tanpa menunggu permintaan."
                footer={
                    <>
                        <Button
                            variant="secondary"
                            onClick={closeGrantModal}
                            disabled={grantForm.processing}
                        >
                            Batal
                        </Button>
                        <Button
                            type="submit"
                            form="grant-access-form"
                            variant="primary"
                            loading={grantForm.processing}
                        >
                            Simpan Akses
                        </Button>
                    </>
                }
            >
                <form id="grant-access-form" onSubmit={handleGrantSubmit} className="space-y-4">
                    <Select
                        label="Customer"
                        value={grantForm.data.user_id}
                        onChange={(e) => grantForm.setData('user_id', e.target.value)}
                        error={grantForm.errors.user_id}
                        required
                    >
                        <option value="">Pilih customer...</option>
                        {customers.map((customer) => (
                            <option key={customer.id} value={customer.id}>
                                {customer.name}
                            </option>
                        ))}
                    </Select>

                    <Select
                        label="Video"
                        value={grantForm.data.video_id}
                        onChange={(e) => grantForm.setData('video_id', e.target.value)}
                        error={grantForm.errors.video_id}
                        required
                    >
                        <option value="">Pilih video...</option>
                        {videos.map((video) => (
                            <option key={video.id} value={video.id}>
                                {video.title}
                            </option>
                        ))}
                    </Select>

                    <AccessPeriodFields
                        startsAt={grantForm.data.starts_at}
                        endsAt={grantForm.data.ends_at}
                        onStartsAtChange={(value) => {
                            setClientEndsAtError(null);
                            grantForm.setData('starts_at', value);
                        }}
                        onEndsAtChange={(value) => {
                            setClientEndsAtError(null);
                            grantForm.setData('ends_at', value);
                        }}
                        startsAtError={grantForm.errors.starts_at}
                        endsAtError={clientEndsAtError || grantForm.errors.ends_at}
                    />
                </form>
            </Modal>

            <EditAccessModal access={editTarget} onClose={() => setEditTarget(null)} />

            <ConfirmDialog
                open={Boolean(revokeTarget)}
                onClose={() => setRevokeTarget(null)}
                title="Batalkan Akses Video"
                message={
                    revokeTarget
                        ? `Batalkan akses ${revokeTarget.customer?.name} untuk video "${revokeTarget.video?.title}"? Customer tidak akan bisa menonton video ini lagi.`
                        : ''
                }
                confirmLabel="Batalkan Akses"
                onConfirm={handleRevokeConfirm}
                processing={revoking}
            />
        </>
    );
}

Index.layout = (page) => <AdminLayout>{page}</AdminLayout>;

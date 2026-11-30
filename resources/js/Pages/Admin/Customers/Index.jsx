import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { KeyRound, Pencil, Plus, Search, UserCheck, UserX, Users } from 'lucide-react';
import Avatar from '../../../Components/Avatar';
import Badge from '../../../Components/Badge';
import Button from '../../../Components/Button';
import ConfirmDialog from '../../../Components/ConfirmDialog';
import EmptyState from '../../../Components/EmptyState';
import IconButton from '../../../Components/IconButton';
import PageHeader from '../../../Components/PageHeader';
import PillTabs from '../../../Components/PillTabs';
import ResponsiveDataView from '../../../Components/ResponsiveDataView';
import SearchInput from '../../../Components/SearchInput';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatDate } from '../../../lib/format';

const STATUS_TABS = [
    { value: 'active', label: 'Aktif' },
    { value: 'inactive', label: 'Tidak aktif' },
    { value: 'all', label: 'Semua' },
];

export default function Index({ customers = {}, filters = {} }) {
    const searchQuery = filters?.search ?? '';
    const statusFilter = filters?.status ?? 'active';

    const [deactivateTarget, setDeactivateTarget] = useState(null);
    const [restoreTarget, setRestoreTarget] = useState(null);
    const [processingAction, setProcessingAction] = useState(false);

    const handleStatusChange = (status) => {
        router.get(
            '/admin/customers',
            {
                ...(searchQuery ? { search: searchQuery } : {}),
                status,
            },
            { preserveState: true, replace: true },
        );
    };

    const handleDeactivate = () => {
        if (!deactivateTarget) return;
        setProcessingAction(true);
        router.delete(`/admin/customers/${deactivateTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setProcessingAction(false);
                setDeactivateTarget(null);
            },
        });
    };

    const handleRestore = () => {
        if (!restoreTarget) return;
        setProcessingAction(true);
        router.post(
            `/admin/customers/${restoreTarget.id}/restore`,
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessingAction(false);
                    setRestoreTarget(null);
                },
            },
        );
    };

    const renderActions = (customer) => {
        const isActive = customer.is_active ?? true;

        return (
            <div className="inline-flex items-center justify-end gap-1">
                <IconButton
                    icon={KeyRound}
                    label={`Lihat akses ${customer.name}`}
                    size="sm"
                    href={`/admin/accesses?customer=${customer.id}`}
                />
                {isActive ? (
                    <>
                        <IconButton
                            icon={Pencil}
                            label={`Edit ${customer.name}`}
                            size="sm"
                            href={`/admin/customers/${customer.id}/edit`}
                        />
                        <IconButton
                            icon={UserX}
                            label={`Nonaktifkan ${customer.name}`}
                            variant="danger"
                            size="sm"
                            onClick={() => setDeactivateTarget(customer)}
                        />
                    </>
                ) : (
                    <IconButton
                        icon={UserCheck}
                        label={`Aktifkan kembali ${customer.name}`}
                        size="sm"
                        onClick={() => setRestoreTarget(customer)}
                    />
                )}
            </div>
        );
    };

    const columns = [
        {
            key: 'customer',
            header: 'Customer',
            render: (customer) => {
                const isActive = customer.is_active ?? true;
                return (
                    <div className="flex min-w-0 items-center gap-3">
                        <Avatar name={customer.name} size="sm" />
                        <div className="min-w-0">
                            <p
                                className="max-w-[220px] wide:max-w-[300px] truncate font-semibold text-ink"
                                title={customer.name}
                            >
                                {customer.name}
                            </p>
                            <p
                                className="max-w-[220px] wide:max-w-[300px] truncate text-xs text-ink-muted"
                                title={customer.email}
                            >
                                {customer.email}
                            </p>
                            {!isActive && customer.deactivated_at && (
                                <p className="mt-0.5 text-[11px] text-ink-faint">
                                    Dinonaktifkan {formatDate(customer.deactivated_at)}
                                </p>
                            )}
                        </div>
                    </div>
                );
            },
        },
        {
            key: 'phone',
            header: 'Telepon',
            secondary: true,
            className: 'whitespace-nowrap text-ink-muted',
            render: (customer) => customer.phone || '-',
        },
        {
            key: 'status',
            header: 'Status',
            className: 'whitespace-nowrap',
            render: (customer) => {
                const isActive = customer.is_active ?? true;
                return (
                    <Badge tone={isActive ? 'ok' : 'neutral'} dot>
                        {isActive ? 'Aktif' : 'Tidak aktif'}
                    </Badge>
                );
            },
        },
        {
            key: 'created_at',
            header: 'Dibuat',
            className: 'whitespace-nowrap text-ink-muted',
            render: (customer) => formatDate(customer.created_at),
        },
        {
            key: 'actions',
            header: 'Aksi',
            align: 'right',
            className: 'whitespace-nowrap',
            render: renderActions,
        },
    ];

    const emptyTitle = searchQuery
        ? 'Tidak ditemukan.'
        : statusFilter === 'inactive'
          ? 'Tidak ada customer tidak aktif.'
          : 'Belum ada customer.';

    const emptyDescription = searchQuery
        ? `Tidak ada customer yang cocok dengan kata kunci "${searchQuery}".`
        : statusFilter === 'inactive'
          ? 'Customer yang dinonaktifkan akan muncul di sini dan dapat diaktifkan kembali.'
          : 'Tambahkan customer baru agar mereka bisa login dan mengajukan akses video.';

    return (
        <>
            <Head title="Customer" />

            <PageHeader
                title="Customer"
                subtitle="Kelola akun customer yang dapat mengajukan izin menonton video."
                actions={
                    <Button variant="primary" href="/admin/customers/create">
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Tambah Customer
                    </Button>
                }
            />

            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <PillTabs
                    items={STATUS_TABS}
                    value={statusFilter}
                    onChange={handleStatusChange}
                    aria-label="Filter status customer"
                />

                <SearchInput
                    initialValue={searchQuery}
                    extraParams={{ status: statusFilter }}
                    routeUrl="/admin/customers"
                    placeholder="Cari nama atau email customer..."
                    className="w-full sm:max-w-xs"
                />
            </div>

            <ResponsiveDataView
                paginator={customers}
                propName="customers"
                resetKey={`${statusFilter}-${searchQuery}`}
                columns={columns}
                empty={
                    <EmptyState
                        icon={searchQuery ? Search : Users}
                        title={emptyTitle}
                        description={emptyDescription}
                        action={
                            !searchQuery &&
                            statusFilter !== 'inactive' && (
                                <Button variant="primary" href="/admin/customers/create">
                                    <Plus className="h-4 w-4" aria-hidden="true" />
                                    Tambah Customer
                                </Button>
                            )
                        }
                    />
                }
                renderCard={(customer) => {
                    const isActive = customer.is_active ?? true;
                    return (
                        <div className="space-y-3">
                            <div className="flex items-start gap-3">
                                <Avatar name={customer.name} size="md" />
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <p className="truncate text-sm font-semibold text-ink">
                                            {customer.name}
                                        </p>
                                        <Badge tone={isActive ? 'ok' : 'neutral'} dot>
                                            {isActive ? 'Aktif' : 'Tidak aktif'}
                                        </Badge>
                                    </div>
                                    <p className="truncate text-xs text-ink-muted">
                                        {customer.email}
                                        {customer.phone ? ` · ${customer.phone}` : ''}
                                    </p>
                                    <p className="mt-0.5 text-xs text-ink-faint">
                                        Dibuat {formatDate(customer.created_at)}
                                        {!isActive && customer.deactivated_at
                                            ? ` · Dinonaktifkan ${formatDate(customer.deactivated_at)}`
                                            : ''}
                                    </p>
                                </div>
                            </div>
                            <div className="flex justify-end border-t border-line pt-2.5">
                                {renderActions(customer)}
                            </div>
                        </div>
                    );
                }}
            />

            <ConfirmDialog
                open={Boolean(deactivateTarget)}
                onClose={() => setDeactivateTarget(null)}
                title="Nonaktifkan Customer"
                message={
                    deactivateTarget
                        ? `Nonaktifkan customer ${deactivateTarget.name}? Customer tidak bisa login, akses aktifnya dibatalkan, dan permintaan yang menunggu otomatis ditolak. Customer bisa diaktifkan kembali nanti.`
                        : ''
                }
                confirmLabel="Nonaktifkan"
                onConfirm={handleDeactivate}
                processing={processingAction}
            />

            <ConfirmDialog
                open={Boolean(restoreTarget)}
                onClose={() => setRestoreTarget(null)}
                title="Aktifkan Kembali Customer"
                message={
                    restoreTarget
                        ? `Aktifkan kembali ${restoreTarget.name}? Customer bisa login lagi. Akses lama tidak dikembalikan, jadi customer perlu mengajukan ulang.`
                        : ''
                }
                confirmLabel="Aktifkan Kembali"
                variant="primary"
                onConfirm={handleRestore}
                processing={processingAction}
            />
        </>
    );
}

Index.layout = (page) => <AdminLayout>{page}</AdminLayout>;

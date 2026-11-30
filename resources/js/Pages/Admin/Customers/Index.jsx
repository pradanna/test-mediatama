import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { KeyRound, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import Avatar from '../../../Components/Avatar';
import Button from '../../../Components/Button';
import ConfirmDialog from '../../../Components/ConfirmDialog';
import EmptyState from '../../../Components/EmptyState';
import IconButton from '../../../Components/IconButton';
import PageHeader from '../../../Components/PageHeader';
import ResponsiveDataView from '../../../Components/ResponsiveDataView';
import SearchInput from '../../../Components/SearchInput';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatDate } from '../../../lib/format';

export default function Index({ customers = {}, filters = {} }) {
    const searchQuery = filters?.search ?? '';

    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const handleDelete = () => {
        if (!deleteTarget) return;
        setDeleting(true);
        router.delete(`/admin/customers/${deleteTarget.id}`, {
            preserveScroll: true,
            onFinish: () => {
                setDeleting(false);
                setDeleteTarget(null);
            },
        });
    };

    const renderActions = (customer) => (
        <div className="inline-flex items-center justify-end gap-1">
            <IconButton
                icon={KeyRound}
                label={`Lihat akses ${customer.name}`}
                size="sm"
                href={`/admin/accesses?customer=${customer.id}`}
            />
            <IconButton
                icon={Pencil}
                label={`Edit ${customer.name}`}
                size="sm"
                href={`/admin/customers/${customer.id}/edit`}
            />
            <IconButton
                icon={Trash2}
                label={`Hapus ${customer.name}`}
                variant="danger"
                size="sm"
                onClick={() => setDeleteTarget(customer)}
            />
        </div>
    );

    const columns = [
        {
            key: 'customer',
            header: 'Customer',
            render: (customer) => (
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
                    </div>
                </div>
            ),
        },
        {
            key: 'phone',
            header: 'Telepon',
            secondary: true,
            className: 'whitespace-nowrap text-ink-muted',
            render: (customer) => customer.phone || '-',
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

            <div className="mb-4">
                <SearchInput
                    initialValue={searchQuery}
                    routeUrl="/admin/customers"
                    placeholder="Cari nama atau email customer..."
                    className="max-w-sm"
                />
            </div>

            <ResponsiveDataView
                paginator={customers}
                propName="customers"
                resetKey={searchQuery}
                columns={columns}
                empty={
                    <EmptyState
                        icon={searchQuery ? Search : Users}
                        title={searchQuery ? 'Customer tidak ditemukan' : 'Belum ada customer'}
                        description={
                            searchQuery
                                ? `Tidak ada customer yang cocok dengan kata kunci "${searchQuery}".`
                                : 'Tambahkan customer baru agar mereka bisa login dan mengajukan akses video.'
                        }
                        action={
                            !searchQuery && (
                                <Button variant="primary" href="/admin/customers/create">
                                    <Plus className="h-4 w-4" aria-hidden="true" />
                                    Tambah Customer
                                </Button>
                            )
                        }
                    />
                }
                renderCard={(customer) => (
                    <div className="space-y-3">
                        <div className="flex items-center gap-3">
                            <Avatar name={customer.name} size="md" />
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-ink">
                                    {customer.name}
                                </p>
                                <p className="truncate text-xs text-ink-muted">
                                    {customer.email}
                                    {customer.phone ? ` · ${customer.phone}` : ''}
                                </p>
                                <p className="mt-0.5 text-xs text-ink-faint">
                                    Dibuat {formatDate(customer.created_at)}
                                </p>
                            </div>
                        </div>
                        <div className="flex justify-end border-t border-line pt-2.5">
                            {renderActions(customer)}
                        </div>
                    </div>
                )}
            />

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                title="Hapus Customer"
                message={
                    deleteTarget
                        ? `Hapus customer ${deleteTarget.name}? Customer tidak bisa login lagi, akses aktifnya dibatalkan, dan permintaan yang menunggu otomatis ditolak.`
                        : ''
                }
                confirmLabel="Hapus"
                onConfirm={handleDelete}
                processing={deleting}
            />
        </>
    );
}

Index.layout = (page) => <AdminLayout>{page}</AdminLayout>;

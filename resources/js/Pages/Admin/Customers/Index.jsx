import { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { KeyRound, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import Avatar from '../../../Components/Avatar';
import Button from '../../../Components/Button';
import Card from '../../../Components/Card';
import ConfirmDialog from '../../../Components/ConfirmDialog';
import EmptyState from '../../../Components/EmptyState';
import IconButton from '../../../Components/IconButton';
import PageHeader from '../../../Components/PageHeader';
import Pagination from '../../../Components/Pagination';
import SearchInput from '../../../Components/SearchInput';
import AdminLayout from '../../../Layouts/AdminLayout';
import { formatDate } from '../../../lib/format';

export default function Index({ customers = {}, filters = {} }) {
    const items = customers?.data ?? [];
    const links = customers?.links ?? [];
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

            <Card noPadding>
                <div className="border-b border-line p-4 sm:p-6">
                    <SearchInput
                        initialValue={searchQuery}
                        routeUrl="/admin/customers"
                        placeholder="Cari nama atau email customer..."
                        className="max-w-sm"
                    />
                </div>

                {items.length === 0 ? (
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
                ) : (
                    <ul className="divide-y divide-line">
                        {items.map((customer) => (
                            <li
                                key={customer.id}
                                className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 hover:bg-canvas sm:px-6 transition-colors"
                            >
                                <div className="flex min-w-0 items-center gap-3.5">
                                    <Avatar name={customer.name} size="md" />
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-ink">
                                            {customer.name}
                                        </p>
                                        <p className="truncate text-xs text-ink-muted">
                                            {customer.email}
                                            {customer.phone ? ` · ${customer.phone}` : ''}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 ml-auto">
                                    <span className="hidden wide:inline text-xs text-ink-faint">
                                        Dibuat {formatDate(customer.created_at)}
                                    </span>
                                    <div className="flex items-center gap-1">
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
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>

            <Pagination links={links} className="mt-6" />

            <ConfirmDialog
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                title="Hapus Customer"
                message={
                    deleteTarget
                        ? `Hapus customer ${deleteTarget.name}? Customer tidak bisa login lagi, akses aktifnya dicabut, dan permintaan yang menunggu otomatis ditolak.`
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

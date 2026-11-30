import { Head } from '@inertiajs/react';
import { Inbox } from 'lucide-react';
import Button from '../../Components/Button';
import DeletedLabel from '../../Components/DeletedLabel';
import EmptyState from '../../Components/EmptyState';
import PageHeader from '../../Components/PageHeader';
import ResponsiveDataView from '../../Components/ResponsiveDataView';
import StatusBadge from '../../Components/StatusBadge';
import CustomerLayout from '../../Layouts/CustomerLayout';
import { formatDateTime } from '../../lib/format';

export default function Requests({ requests = {} }) {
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

            <ResponsiveDataView
                paginator={requests}
                propName="requests"
                columns={columns}
                empty={
                    <EmptyState
                        icon={Inbox}
                        title="Belum ada permintaan"
                        description="Anda belum pernah mengajukan izin menonton video."
                        action={
                            <Button variant="primary" href="/dashboard">
                                Lihat Video
                            </Button>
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
                            <div className="rounded-xl bg-canvas px-3.5 py-2 text-xs text-ink-muted">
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

import { Head } from '@inertiajs/react';
import { Inbox } from 'lucide-react';
import Button from '../../Components/Button';
import Card from '../../Components/Card';
import DeletedLabel from '../../Components/DeletedLabel';
import EmptyState from '../../Components/EmptyState';
import PageHeader from '../../Components/PageHeader';
import Pagination from '../../Components/Pagination';
import StatusBadge from '../../Components/StatusBadge';
import CustomerLayout from '../../Layouts/CustomerLayout';
import { formatDateTime } from '../../lib/format';

export default function Requests({ requests = {} }) {
    const items = requests?.data ?? [];
    const links = requests?.links ?? [];

    return (
        <>
            <Head title="Permintaan Saya" />

            <PageHeader
                title="Permintaan Saya"
                subtitle="Riwayat pengajuan izin menonton video Anda."
            />

            <Card noPadding>
                {items.length === 0 ? (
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
                ) : (
                    <ul className="divide-y divide-line">
                        {items.map((item) => (
                            <li
                                key={item.id}
                                className="flex flex-col gap-3 px-4 py-4 hover:bg-canvas sm:flex-row sm:items-start sm:justify-between sm:gap-6 sm:px-6 transition-colors"
                            >
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <DeletedLabel
                                            name={item.video?.title ?? 'Video'}
                                            deleted={Boolean(item.video?.deleted)}
                                            className="text-sm font-semibold text-ink"
                                        />
                                    </div>

                                    <p className="mt-0.5 text-xs text-ink-muted">
                                        Diajukan {formatDateTime(item.created_at)}
                                    </p>

                                    {item.message && (
                                        <p className="mt-2 text-sm text-ink-muted break-words">
                                            “{item.message}”
                                        </p>
                                    )}

                                    {(item.reviewed_at || item.admin_note) && (
                                        <div className="mt-2.5 rounded-xl bg-canvas px-3.5 py-2 text-xs text-ink-muted">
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

                                <div className="shrink-0 sm:pt-0.5">
                                    <StatusBadge type="request" value={item.status} />
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>

            <Pagination links={links} className="mt-6" />
        </>
    );
}

Requests.layout = (page) => <CustomerLayout>{page}</CustomerLayout>;

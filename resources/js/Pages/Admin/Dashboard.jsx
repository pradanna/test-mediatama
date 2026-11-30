import { useState } from 'react';
import { Head } from '@inertiajs/react';
import { Clock, Film, History, Inbox, KeyRound, Users } from 'lucide-react';
import ApproveRequestModal from '../../Components/Access/ApproveRequestModal';
import RejectRequestModal from '../../Components/Access/RejectRequestModal';
import ActivityItem from '../../Components/Admin/ActivityItem';
import Badge from '../../Components/Badge';
import Button from '../../Components/Button';
import DashboardSection from '../../Components/DashboardSection';
import DataList from '../../Components/DataList';
import DataListRow from '../../Components/DataListRow';
import DeletedLabel from '../../Components/DeletedLabel';
import PageHeader from '../../Components/PageHeader';
import StatCard from '../../Components/StatCard';
import VideoThumbnail from '../../Components/Video/VideoThumbnail';
import AdminLayout from '../../Layouts/AdminLayout';
import { formatRelative, formatRemaining } from '../../lib/format';
import { useOnboardingTour } from '../../lib/useOnboardingTour';

// Fallback sementara sampai BE-19 selesai mengirim props §7a
const DUMMY_PENDING_LIST = [];
const DUMMY_EXPIRING_ACCESSES = [];
const DUMMY_RECENT_ACTIVITIES = [];
const DUMMY_POPULAR_VIDEOS = [];

export default function Dashboard({
    stats = {},
    pending_list = null,
    expiring_accesses = null,
    recent_activities = null,
    popular_videos = null,
}) {
    useOnboardingTour('admin');

    const [approveTarget, setApproveTarget] = useState(null);
    const [rejectTarget, setRejectTarget] = useState(null);

    const {
        customers = 0,
        videos = 0,
        pending_requests = 0,
        active_accesses = 0,
    } = stats;

    const pendingList = pending_list ?? DUMMY_PENDING_LIST;
    const expiringAccesses = expiring_accesses ?? DUMMY_EXPIRING_ACCESSES;
    const recentActivities = recent_activities ?? DUMMY_RECENT_ACTIVITIES;
    const popularVideos = popular_videos ?? DUMMY_POPULAR_VIDEOS;

    return (
        <>
            <Head title="Dashboard" />

            <PageHeader
                title="Dashboard"
                subtitle="Ringkasan data customer, video, dan perizinan."
            />

            <div data-tour="stats" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    label="Total Customer"
                    value={customers}
                    icon={Users}
                    caption="Customer terdaftar"
                    href="/admin/customers"
                    linkLabel="Kelola customer →"
                />

                <StatCard
                    label="Total Video"
                    value={videos}
                    icon={Film}
                    caption="Video tersedia"
                    href="/admin/videos"
                    linkLabel="Kelola video →"
                />

                <StatCard
                    label="Permintaan Menunggu"
                    value={pending_requests}
                    icon={Inbox}
                    badge={
                        pending_requests > 0 ? (
                            <Badge tone="warn">Perlu ditinjau</Badge>
                        ) : null
                    }
                    caption="Menunggu persetujuan"
                    href="/admin/requests"
                    linkLabel="Tinjau →"
                />

                <StatCard
                    label="Akses Aktif"
                    value={active_accesses}
                    icon={KeyRound}
                    caption="Sedang berlaku"
                    href="/admin/accesses"
                    linkLabel="Lihat akses →"
                />
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3 wide:gap-6">
                <DashboardSection
                    title="Perlu ditinjau"
                    description="Permintaan terlama yang menunggu persetujuan admin."
                    href="/admin/requests"
                    empty={pendingList.length === 0}
                    emptyIcon={Inbox}
                    emptyTitle="Tidak ada permintaan yang menunggu."
                    className="lg:col-span-2"
                >
                    <DataList>
                        {pendingList.map((item) => {
                            const isDeletedRow = Boolean(item.customer?.deleted || item.video?.deleted);

                            return (
                                <DataListRow
                                    key={item.id}
                                    actions={
                                        !isDeletedRow ? (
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
                                    <div className="min-w-0 space-y-1">
                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                            <span className="text-sm font-semibold text-ink">
                                                <DeletedLabel
                                                    name={item.customer?.name ?? '-'}
                                                    deleted={Boolean(item.customer?.deleted)}
                                                    label="Tidak aktif"
                                                />
                                            </span>
                                            <span className="text-xs text-ink-faint">
                                                · menunggu {formatRelative(item.created_at)}
                                            </span>
                                        </div>

                                        <p className="truncate text-sm font-medium text-ink">
                                            <DeletedLabel
                                                name={item.video?.title ?? '-'}
                                                deleted={Boolean(item.video?.deleted)}
                                            />
                                        </p>

                                        {item.message && (
                                            <p className="truncate text-xs text-ink-muted" title={item.message}>
                                                “{item.message}”
                                            </p>
                                        )}
                                    </div>
                                </DataListRow>
                            );
                        })}
                    </DataList>
                </DashboardSection>

                <DashboardSection
                    title="Segera berakhir"
                    description="Akses aktif yang berakhir dalam 24 jam ke depan."
                    href="/admin/accesses"
                    empty={expiringAccesses.length === 0}
                    emptyIcon={Clock}
                    emptyTitle="Tidak ada akses yang berakhir dalam 24 jam."
                >
                    <DataList>
                        {expiringAccesses.map((item) => (
                            <DataListRow
                                key={item.id}
                                actions={
                                    <Badge tone="warn">
                                        {formatRemaining(item.ends_at)}
                                    </Badge>
                                }
                            >
                                <div className="min-w-0 space-y-0.5">
                                    <p className="truncate text-sm font-semibold text-ink">
                                        <DeletedLabel
                                            name={item.customer?.name ?? '-'}
                                            deleted={Boolean(item.customer?.deleted)}
                                            label="Tidak aktif"
                                        />
                                    </p>
                                    <p className="truncate text-xs text-ink-muted">
                                        <DeletedLabel
                                            name={item.video?.title ?? '-'}
                                            deleted={Boolean(item.video?.deleted)}
                                        />
                                    </p>
                                </div>
                            </DataListRow>
                        ))}
                    </DataList>
                </DashboardSection>

                <DashboardSection
                    title="Aktivitas terbaru"
                    description="Riwayat permintaan dan pengelolaan akses terbaru."
                    empty={recentActivities.length === 0}
                    emptyIcon={History}
                    emptyTitle="Belum ada aktivitas."
                    className="lg:col-span-2"
                >
                    <DataList>
                        {recentActivities.map((activity, index) => (
                            <ActivityItem
                                key={`${activity.type}-${activity.at}-${index}`}
                                activity={activity}
                            />
                        ))}
                    </DataList>
                </DashboardSection>

                <DashboardSection
                    title="Video terpopuler"
                    description="Video dengan permintaan akses terbanyak."
                    href="/admin/videos"
                    empty={popularVideos.length === 0}
                    emptyIcon={Film}
                    emptyTitle="Belum ada permintaan video."
                >
                    <DataList>
                        {popularVideos.map((video, index) => (
                            <DataListRow key={video.id}>
                                <div className="flex min-w-0 items-center gap-3">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-canvas text-xs font-semibold text-ink-muted">
                                        {index + 1}
                                    </span>
                                    <VideoThumbnail
                                        size="sm"
                                        src={video.thumbnail_url}
                                        alt={video.title}
                                    />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-semibold text-ink">
                                            {video.title}
                                        </p>
                                        <p className="mt-0.5 text-xs text-ink-muted">
                                            {video.requests_count} permintaan · {video.active_accesses_count} akses aktif
                                        </p>
                                    </div>
                                </div>
                            </DataListRow>
                        ))}
                    </DataList>
                </DashboardSection>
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

Dashboard.layout = (page) => <AdminLayout>{page}</AdminLayout>;

import { Head } from '@inertiajs/react';
import { Film, Inbox, KeyRound, Users } from 'lucide-react';
import Badge from '../../Components/Badge';
import PageHeader from '../../Components/PageHeader';
import StatCard from '../../Components/StatCard';
import AdminLayout from '../../Layouts/AdminLayout';
import { useOnboardingTour } from '../../lib/useOnboardingTour';

export default function Dashboard({ stats = {} }) {
    useOnboardingTour('admin');

    const {
        customers = 0,
        videos = 0,
        pending_requests = 0,
        active_accesses = 0,
    } = stats;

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
        </>
    );
}

Dashboard.layout = (page) => <AdminLayout>{page}</AdminLayout>;

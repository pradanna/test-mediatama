import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Film, Inbox, KeyRound, LayoutGrid, LogOut, Menu, Users, X } from 'lucide-react';
import Avatar from '../Components/Avatar';
import BrandLogo from '../Components/BrandLogo';
import CountBadge from '../Components/CountBadge';
import FlashToast from '../Components/FlashToast';
import IconButton from '../Components/IconButton';
import NavGroupLabel from '../Components/NavGroupLabel';

function isMenuActive(currentUrl, href, exact = false) {
    const path = currentUrl.split('?')[0];
    if (exact) return path === href;
    return path === href || path.startsWith(`${href}/`);
}

export default function AdminLayout({ children, actions = null }) {
    const { url, props } = usePage();
    const [mobileOpen, setMobileOpen] = useState(false);

    const user = props?.auth?.user ?? { name: '', email: '' };
    const pendingRequests = props?.pending_requests ?? props?.stats?.pending_requests ?? 0;

    const navGroups = [
        {
            group: null,
            items: [
                { label: 'Dashboard', href: '/admin', icon: LayoutGrid, exact: true },
            ],
        },
        {
            group: 'Master Data',
            items: [
                { label: 'Customer', href: '/admin/customers', icon: Users },
                { label: 'Video', href: '/admin/videos', icon: Film },
            ],
        },
        {
            group: 'Perizinan',
            items: [
                { label: 'Permintaan', href: '/admin/requests', icon: Inbox, badge: pendingRequests },
                { label: 'Akses Video', href: '/admin/accesses', icon: KeyRound },
            ],
        },
    ];

    const handleLogout = () => {
        router.post('/logout');
    };

    const sidebarContent = (
        <div className="flex h-full flex-col justify-between">
            <div className="overflow-y-auto">
                <div className="flex items-center justify-between px-5 py-6">
                    <Link href="/admin" onClick={() => setMobileOpen(false)}>
                        <BrandLogo showSubtitle />
                    </Link>
                    <IconButton
                        icon={X}
                        label="Tutup menu"
                        size="sm"
                        onClick={() => setMobileOpen(false)}
                        className="lg:hidden"
                    />
                </div>

                <nav aria-label="Navigasi admin" className="px-3 pb-4">
                    {navGroups.map((section, index) => (
                        <div key={section.group ?? `group-${index}`}>
                            {section.group && <NavGroupLabel>{section.group}</NavGroupLabel>}
                            <div className="space-y-1">
                                {section.items.map((item) => {
                                    const Icon = item.icon;
                                    const active = isMenuActive(url, item.href, item.exact);

                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            onClick={() => setMobileOpen(false)}
                                            className={`flex items-center justify-between rounded-full px-4 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy ${
                                                active
                                                    ? 'bg-brand-navy text-white'
                                                    : 'text-ink hover:bg-brand-navy-soft'
                                            }`}
                                        >
                                            <span className="flex items-center gap-3">
                                                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                                                <span>{item.label}</span>
                                            </span>
                                            <CountBadge count={item.badge} variant="red" />
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </nav>
            </div>

            <div className="border-t border-line p-4">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                        <Avatar name={user.name} size="md" />
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                            <p className="truncate text-xs text-ink-muted">{user.email}</p>
                        </div>
                    </div>
                    <IconButton
                        icon={LogOut}
                        label="Keluar"
                        variant="danger"
                        size="sm"
                        onClick={handleLogout}
                    />
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-canvas flex">
            <FlashToast />

            {/* Desktop sidebar */}
            <aside className="hidden lg:block lg:w-60 wide:w-[272px] lg:shrink-0 bg-surface border-r border-line sticky top-0 h-screen">
                {sidebarContent}
            </aside>

            {/* Mobile drawer */}
            {mobileOpen && (
                <div className="fixed inset-0 z-40 flex lg:hidden">
                    <div
                        className="fixed inset-0 bg-ink/40"
                        onClick={() => setMobileOpen(false)}
                        aria-hidden="true"
                    />
                    <aside className="relative z-10 w-64 max-w-[80vw] bg-surface border-r border-line h-full">
                        {sidebarContent}
                    </aside>
                </div>
            )}

            {/* Main content area */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="flex h-16 items-center justify-between border-b border-line bg-canvas px-4 lg:px-6 wide:px-10">
                    <div className="flex items-center gap-3 lg:hidden">
                        <IconButton
                            icon={Menu}
                            label="Buka menu"
                            onClick={() => setMobileOpen(true)}
                            className="bg-surface border border-line text-ink"
                        />
                        <BrandLogo imgClassName="h-8" />
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                        {actions}
                    </div>
                </header>

                <main className="flex-1 px-4 py-6 lg:px-6 lg:py-6 wide:px-10 wide:py-8">
                    <div className="w-full wide:mx-auto wide:max-w-[1440px]">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}

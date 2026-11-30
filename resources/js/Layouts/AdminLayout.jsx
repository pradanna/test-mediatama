import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Film, Inbox, KeyRound, LayoutGrid, LogOut, Menu, Users, X } from 'lucide-react';
import Avatar from '../Components/Avatar';
import BrandLogo from '../Components/BrandLogo';
import FlashToast from '../Components/FlashToast';

function isMenuActive(currentUrl, href, exact = false) {
    const path = currentUrl.split('?')[0];
    if (exact) return path === href;
    return path === href || path.startsWith(`${href}/`);
}

export default function AdminLayout({ children, actions = null }) {
    const { url, props } = usePage();
    const [mobileOpen, setMobileOpen] = useState(false);

    // Fallback sementara sampai BE-03 selesai mengirim auth.user
    const user = props?.auth?.user ?? {
        name: 'Demo Admin',
        email: 'demo@mediatama.test',
        role: 'admin',
    };

    const pendingRequests = props?.pending_requests ?? props?.stats?.pending_requests ?? 0;

    const navItems = [
        { label: 'Dashboard', href: '/admin', icon: LayoutGrid, exact: true },
        { label: 'Customer', href: '/admin/customers', icon: Users },
        { label: 'Video', href: '/admin/videos', icon: Film },
        {
            label: 'Permintaan',
            href: '/admin/requests',
            icon: Inbox,
            badge: pendingRequests > 0 ? pendingRequests : null,
        },
        { label: 'Akses', href: '/admin/accesses', icon: KeyRound },
    ];

    const handleLogout = () => {
        router.post('/logout');
    };

    const sidebarContent = (
        <div className="flex h-full flex-col justify-between">
            <div>
                <div className="flex items-center justify-between px-5 py-6">
                    <Link href="/admin" onClick={() => setMobileOpen(false)}>
                        <BrandLogo />
                    </Link>
                    <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        aria-label="Tutup menu"
                        className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted hover:bg-canvas hover:text-ink lg:hidden cursor-pointer"
                    >
                        <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                </div>

                <nav aria-label="Navigasi admin" className="space-y-1 px-3">
                    {navItems.map((item) => {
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
                                {item.badge !== null && item.badge !== undefined && (
                                    <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-brand-red px-1.5 py-0.5 text-[11px] font-semibold leading-none text-white">
                                        {item.badge}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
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
                    <button
                        type="button"
                        onClick={handleLogout}
                        title="Keluar"
                        aria-label="Keluar"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-danger-soft hover:text-danger focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy cursor-pointer"
                    >
                        <LogOut className="h-4 w-4" aria-hidden="true" />
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-canvas flex">
            <FlashToast />

            {/* Desktop sidebar */}
            <aside className="hidden lg:block lg:w-64 lg:shrink-0 bg-surface border-r border-line sticky top-0 h-screen">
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
                <header className="flex h-16 items-center justify-between border-b border-line bg-canvas px-4 lg:px-8">
                    <div className="flex items-center gap-3 lg:hidden">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Buka menu"
                            className="flex h-10 w-10 items-center justify-center rounded-full bg-surface border border-line text-ink hover:bg-canvas focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy cursor-pointer"
                        >
                            <Menu className="h-5 w-5" aria-hidden="true" />
                        </button>
                        <BrandLogo showSubtitle={false} />
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                        {actions}
                    </div>
                </header>

                <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
                    {children}
                </main>
            </div>
        </div>
    );
}

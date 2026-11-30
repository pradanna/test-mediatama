import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Menu, X } from 'lucide-react';
import BrandLogo from '../Components/BrandLogo';
import FlashToast from '../Components/FlashToast';
import IconButton from '../Components/IconButton';
import UserMenu from '../Components/UserMenu';

function isNavActive(currentUrl, href) {
    const path = currentUrl.split('?')[0];
    return path === href || path.startsWith(`${href}/`);
}

export default function CustomerLayout({ children }) {
    const { url } = usePage();
    const [mobileOpen, setMobileOpen] = useState(false);

    const navItems = [
        { label: 'Video', href: '/dashboard' },
        { label: 'Permintaan Saya', href: '/my-requests', tourId: 'nav-my-requests' },
        { label: 'Riwayat', href: '/my-activity', tourId: 'nav-activity' },
    ];

    return (
        <div className="min-h-screen bg-canvas">
            <FlashToast />

            <header className="sticky top-0 z-30 border-t-[3px] border-t-brand-red border-b border-line bg-surface">
                <div className="mx-auto flex h-16 max-w-6xl wide:max-w-[1440px] items-center justify-between gap-4 px-4 lg:px-6 wide:px-10">
                    <div className="flex items-center gap-6">
                        <Link href="/dashboard">
                            <BrandLogo imgClassName="h-8" />
                        </Link>

                        <nav aria-label="Navigasi customer" className="hidden md:flex items-center gap-2">
                            {navItems.map((item) => {
                                const active = isNavActive(url, item.href);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        data-tour={item.tourId}
                                        className={`rounded-full px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy ${
                                            active
                                                ? 'bg-brand-navy text-white'
                                                : 'text-ink hover:bg-brand-navy-soft'
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    <div className="flex items-center gap-2">
                        <UserMenu />
                        <IconButton
                            icon={mobileOpen ? X : Menu}
                            label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
                            onClick={() => setMobileOpen((prev) => !prev)}
                            className="md:hidden border border-line bg-surface text-ink"
                        />
                    </div>
                </div>

                {/* Mobile nav */}
                {mobileOpen && (
                    <div className="border-t border-line bg-surface px-4 py-3 md:hidden">
                        <nav aria-label="Navigasi mobile" className="space-y-1">
                            {navItems.map((item) => {
                                const active = isNavActive(url, item.href);
                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={`block rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${
                                            active
                                                ? 'bg-brand-navy text-white'
                                                : 'text-ink hover:bg-brand-navy-soft'
                                        }`}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>
                )}
            </header>

            <main className="mx-auto max-w-6xl wide:max-w-[1440px] px-4 py-6 lg:px-6 lg:py-6 wide:px-10 wide:py-8">
                {children}
            </main>
        </div>
    );
}

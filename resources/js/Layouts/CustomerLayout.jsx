import { useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { ChevronDown, LogOut, Menu, X } from 'lucide-react';
import Avatar from '../Components/Avatar';
import BrandLogo from '../Components/BrandLogo';
import Button from '../Components/Button';
import FlashToast from '../Components/FlashToast';
import IconButton from '../Components/IconButton';

function isNavActive(currentUrl, href) {
    const path = currentUrl.split('?')[0];
    return path === href || path.startsWith(`${href}/`);
}

export default function CustomerLayout({ children }) {
    const { url, props } = usePage();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef(null);

    const user = props?.auth?.user ?? { name: '', email: '' };

    const navItems = [
        { label: 'Video', href: '/dashboard' },
        { label: 'Permintaan Saya', href: '/my-requests' },
    ];

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = () => {
        setDropdownOpen(false);
        setMobileOpen(false);
        router.post('/logout');
    };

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

                    {/* Desktop user menu */}
                    <div className="hidden md:block relative" ref={dropdownRef}>
                        <button
                            type="button"
                            onClick={() => setDropdownOpen((prev) => !prev)}
                            className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-3 text-sm font-medium text-ink hover:bg-canvas focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy cursor-pointer"
                        >
                            <Avatar name={user.name} size="sm" />
                            <span>{user.name}</span>
                            <ChevronDown className="h-4 w-4 text-ink-muted" aria-hidden="true" />
                        </button>

                        {dropdownOpen && (
                            <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-line bg-surface p-1.5 shadow-sm">
                                <div className="border-b border-line px-3 py-2">
                                    <p className="truncate text-xs font-semibold text-ink">{user.name}</p>
                                    <p className="truncate text-xs text-ink-muted">{user.email}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-danger hover:bg-danger-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-danger cursor-pointer"
                                >
                                    <LogOut className="h-4 w-4" aria-hidden="true" />
                                    <span>Keluar</span>
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Mobile hamburger */}
                    <IconButton
                        icon={mobileOpen ? X : Menu}
                        label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
                        onClick={() => setMobileOpen((prev) => !prev)}
                        className="md:hidden border border-line bg-surface text-ink"
                    />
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

                        <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                            <div className="flex min-w-0 items-center gap-2.5">
                                <Avatar name={user.name} size="sm" />
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-medium text-ink">{user.name}</p>
                                    <p className="truncate text-xs text-ink-muted">{user.email}</p>
                                </div>
                            </div>
                            <Button variant="danger" size="sm" onClick={handleLogout}>
                                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Keluar</span>
                            </Button>
                        </div>
                    </div>
                )}
            </header>

            <main className="mx-auto max-w-6xl wide:max-w-[1440px] px-4 py-6 lg:px-6 lg:py-6 wide:px-10 wide:py-8">
                {children}
            </main>
        </div>
    );
}

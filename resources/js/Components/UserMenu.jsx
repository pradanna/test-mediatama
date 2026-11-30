import { router, usePage } from '@inertiajs/react';
import { ChevronDown, CircleHelp, LogOut } from 'lucide-react';
import Avatar from './Avatar';
import Badge from './Badge';
import Dropdown from './Dropdown';
import { TOUR_START_EVENT } from '../lib/useOnboardingTour';

export default function UserMenu({ user: overrideUser = null, className = '' }) {
    const { url, props } = usePage();
    const user = overrideUser ?? props?.auth?.user ?? {
        name: 'Pengguna',
        email: '',
        role: 'customer',
    };

    const isAdmin = user.role === 'admin';
    const homePath = isAdmin ? '/admin' : '/dashboard';

    const handleOpenTour = (close) => {
        close();
        const currentPath = (url ?? '').split('?')[0];
        if (currentPath === homePath) {
            window.dispatchEvent(new CustomEvent(TOUR_START_EVENT));
        } else {
            router.visit(`${homePath}?tour=1`);
        }
    };

    return (
        <Dropdown
            align="right"
            width="w-64"
            className={className}
            trigger={
                <span
                    data-tour="user-menu"
                    className="flex items-center gap-2 rounded-full py-1 pl-1 pr-1 sm:pr-2.5 text-sm font-medium text-ink hover:bg-canvas transition-colors"
                >
                    <Avatar name={user.name} size="sm" />
                    <span className="hidden sm:inline max-w-[140px] wide:max-w-[180px] truncate">
                        {user.name}
                    </span>
                    <ChevronDown className="hidden sm:block h-4 w-4 text-ink-muted" aria-hidden="true" />
                </span>
            }
        >
            {({ close }) => (
                <>
                    <div className="flex items-start gap-3 p-2">
                        <Avatar name={user.name} size="md" />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                            {user.email && (
                                <p
                                    className="truncate text-xs text-ink-muted"
                                    title={user.email}
                                >
                                    {user.email}
                                </p>
                            )}
                            <div className="mt-1.5">
                                <Badge tone={isAdmin ? 'navy' : 'neutral'}>
                                    {isAdmin ? 'Admin' : 'Customer'}
                                </Badge>
                            </div>
                        </div>
                    </div>

                    <div className="my-2 border-t border-line" />

                    <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleOpenTour(close)}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink hover:bg-canvas focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy cursor-pointer transition-colors"
                    >
                        <CircleHelp className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                        <span>Lihat panduan</span>
                    </button>

                    <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                            close();
                            router.post('/logout');
                        }}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-danger hover:bg-danger-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-danger cursor-pointer transition-colors"
                    >
                        <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Keluar</span>
                    </button>
                </>
            )}
        </Dropdown>
    );
}

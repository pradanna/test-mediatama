import { Link } from '@inertiajs/react';

function formatLinkLabel(label) {
    if (label.includes('Previous')) return 'Sebelumnya';
    if (label.includes('Next')) return 'Berikutnya';
    return label;
}

export default function Pagination({ links = [], className = '' }) {
    if (!links || links.length <= 3) {
        return null;
    }

    return (
        <nav aria-label="Navigasi halaman" className={`flex flex-wrap items-center justify-center gap-1.5 ${className}`}>
            {links.map((link, index) => {
                const label = formatLinkLabel(link.label);

                if (!link.url) {
                    return (
                        <span
                            key={`${index}-${label}`}
                            className="inline-flex h-9 min-w-9 items-center justify-center rounded-full px-3 text-xs font-medium text-ink-faint"
                        >
                            {label}
                        </span>
                    );
                }

                return (
                    <Link
                        key={`${index}-${label}`}
                        href={link.url}
                        preserveScroll
                        className={`inline-flex h-9 min-w-9 items-center justify-center rounded-full px-3 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-navy ${
                            link.active
                                ? 'bg-brand-navy text-white'
                                : 'bg-surface border border-line text-ink hover:bg-brand-navy-soft'
                        }`}
                    >
                        {label}
                    </Link>
                );
            })}
        </nav>
    );
}

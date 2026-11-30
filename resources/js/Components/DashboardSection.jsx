import { Link } from '@inertiajs/react';
import Card from './Card';
import EmptyState from './EmptyState';

export default function DashboardSection({
    title,
    description,
    href = null,
    linkLabel = 'Lihat semua →',
    empty = false,
    emptyIcon,
    emptyTitle = 'Belum ada data',
    emptyDescription = '',
    className = '',
    children,
}) {
    return (
        <Card noPadding className={`flex flex-col ${className}`}>
            <div className="flex items-start justify-between gap-4 border-b border-line px-4 py-4 lg:px-6">
                <div className="min-w-0">
                    <h2 className="text-base font-semibold text-ink">{title}</h2>
                    {description && (
                        <p className="mt-0.5 text-xs text-ink-muted">{description}</p>
                    )}
                </div>
                {href && (
                    <Link
                        href={href}
                        className="shrink-0 text-xs font-medium text-brand-red hover:text-brand-red-dark whitespace-nowrap focus:outline-none focus-visible:underline"
                    >
                        {linkLabel}
                    </Link>
                )}
            </div>

            <div className="flex-1">
                {empty ? (
                    <EmptyState
                        icon={emptyIcon}
                        title={emptyTitle}
                        description={emptyDescription}
                        className="py-8"
                    />
                ) : (
                    children
                )}
            </div>
        </Card>
    );
}
